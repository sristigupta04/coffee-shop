
import NextAuth, { type DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import crypto from "crypto";

import { prisma } from "@/app/lib/prisma";

// ==========================================
// NEXT AUTH TYPE EXTENSION
// ==========================================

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

// ==========================================
// NEXT AUTH CONFIGURATION
// ==========================================

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    // ======================================
    // CREDENTIALS LOGIN
    // ======================================

    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        phone: {
          label: "Phone",
          type: "text",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        if (!credentials?.password) {
          return null;
        }

        const password = String(credentials.password);

        let user = null;

        // Login using email
        if (credentials.email) {
          const email = String(credentials.email)
            .trim()
            .toLowerCase();

          user = await prisma.user.findUnique({
            where: { email },
          });
        }

        // Login using phone
        else if (credentials.phone) {
          const phone = String(credentials.phone).trim();

          user = await prisma.user.findFirst({
            where: { phone },
          });
        }

        if (!user) {
          return null;
        }

        // Verify password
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

    // ======================================
    // GOOGLE LOGIN
    // ======================================

    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  // ========================================
  // CALLBACKS
  // ========================================

  callbacks: {
    // ======================================
    // SIGN IN CALLBACK
    // ======================================

    async signIn({ user, account }) {
      // Credentials login
      if (account?.provider === "credentials") {
        return true;
      }

      // Google login
      if (account?.provider === "google") {
        if (!user.email) {
          return false;
        }

        const email = user.email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
          where: { email },
        });

        // Create Google user if not exists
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

    // ======================================
    // JWT CALLBACK
    // ======================================

    async jwt({ token, user }) {
      const typedToken = token as typeof token & {
        role?: string;
      };

      // Credentials login:
      // Credentials user ID is our database user ID.
      if (user?.id && token.email) {
        const dbUser = await prisma.user.findUnique({
          where: {
            id: user.id,
          },
          select: {
            id: true,
            role: true,
          },
        });

        if (dbUser) {
          token.sub = dbUser.id;
          typedToken.role = dbUser.role;
          return token;
        }
      }

      // Google login and existing sessions:
      // Find our database user using the verified email.
      if (token.email) {
        const email = token.email.trim().toLowerCase();

        const dbUser = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            role: true,
          },
        });

        if (dbUser) {
          token.sub = dbUser.id;
          typedToken.role = dbUser.role;
          return token;
        }
      }

      // Fallback: retrieve user using database ID.
      if (token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: {
            id: token.sub,
          },
          select: {
            id: true,
            role: true,
          },
        });

        if (dbUser) {
          token.sub = dbUser.id;
          typedToken.role = dbUser.role;
          return token;
        }
      }

      // Do not assign a default ADMIN or USER role.
      delete typedToken.role;

      return token;
    },

    // ======================================
    // SESSION CALLBACK
    // ======================================

    async session({ session, token }) {
      const typedToken = token as typeof token & {
        role?: string;
      };

      if (session.user) {
        if (token.sub) {
          session.user.id = token.sub;
        }

        if (typedToken.role) {
          session.user.role = typedToken.role;
        }
      }

      return session;
    },
  },
});
