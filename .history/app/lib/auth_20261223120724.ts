
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";

import { prisma } from "@/app/lib/prisma";

type AppToken = {
  sub?: string;
  role?: string;
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID!,
      clientSecret:
        process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET!,
    }),

    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email or phone", type: "text" },
        phone: { label: "Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const identifier = String(
          credentials?.email || credentials?.phone || ""
        ).trim();

        const password = String(credentials?.password || "");

        if (!identifier || !password) return null;

        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: identifier },
              { phone: identifier },
            ],
          },
        });

        if (!user || !user.password) return null;

        const validPassword = await bcrypt.compare(
          password,
          user.password
        );

        if (!validPassword) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      const appToken = token as AppToken;

      if (user?.id) {
        appToken.sub = user.id;
        appToken.role = (user as typeof user & { role?: string }).role;
      }

      if (appToken.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: appToken.sub },
          select: {
            id: true,
            role: true,
          },
        });

        if (dbUser) {
          appToken.role = dbUser.role;
        }
      }

      return token;
    },

    async session({ session, token }) {
      const appToken = token as AppToken;

      if (session.user && appToken.sub) {
        Object.assign(session.user, {
          id: appToken.sub,
          role: appToken.role,
        });
      }

      return session;
    },
  },
});
