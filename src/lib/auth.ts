import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: "ATTENDEE" | "ORGANIZER" | "ADMIN";
      organizerStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED";
    };
  }
}
declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "ATTENDEE" | "ORGANIZER" | "ADMIN";
    organizerStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED";
  }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: credentials.email.toLowerCase().trim() } });
        if (!user) return null;
        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          organizerStatus: user.organizerStatus,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role;
        token.organizerStatus = (user as any).organizerStatus;
        return token;
      }
      // Re-read role/organizerStatus from DB so an admin's approval takes
      // effect without forcing the organizer to log out and back in.
      if (token.id) {
        const fresh = await prisma.user.findUnique({ where: { id: token.id } });
        if (fresh) {
          // Prisma types role/organizerStatus as plain `string` (SQLite has no
          // native enum support), but the app only ever writes the literal
          // values below, so this narrowing cast is safe.
          token.role = fresh.role as typeof token.role;
          token.organizerStatus = fresh.organizerStatus as typeof token.organizerStatus;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.organizerStatus = token.organizerStatus;
      return session;
    },
  },
};
