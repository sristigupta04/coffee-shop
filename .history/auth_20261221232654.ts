
import NextAuth, { type DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { prisma } from "@/app/lib/prisma";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    role?: string;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {},
        phone: {},
        password: {},
      },

      async authorize(credentials) {
        if (!credentials?.password) {
          return null;
        }

        const password = String(credentials.password);

        let user;

        if (credentials.email) {
          const email = String(credentials.email)
            .trim()
            .toLowerCase();

          user = await prisma.user.findUnique({
            where: { email },
          });
        } else if (credentials.phone) {
          const phone = String(credentials.phone).trim();

          user = await prisma.user.findFirst({
            where: { phone },
          });
        }

        if (!user) {
          return null;
        }

        const passwordMatch = await bcrypt.compare(
          password,
          user.password
        );

        if (!passwordMatch) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),

    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "credentials") {
        return true;
      }

      if (account?.provider === "google") {
        if (!user.email) {
          return false;
        }

        const email = user.email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
          where: { email },
        });

        if (!existingUser) {
          const randomPassword = await bcrypt.hash(
            crypto.randomBytes(32).toString("hex"),
            10
          );

          await prisma.user.create({
            data: {
              name: user.name || "Google User",
              email,
              password: randomPassword,
              image: user.image || null,
            },
          });
        }
      }

      return true;
    },

    async jwt({ token, user }) {
      const email = token.email?.toLowerCase();

      if (email) {
        const dbUser = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            role: true,
          },
        });

        if (dbUser) {
          token.userId = dbUser.id;
          token.role = dbUser.role;
        }
      }

      // Credentials login fallback
      if (user?.id) {
        token.userId = user.id;
        token.role = user.role;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        if (token.userId) {
          session.user.id = token.userId;
        }

        if (token.role) {
          session.user.role = token.role;
        }
      }

      return session;
    },
  },
});
