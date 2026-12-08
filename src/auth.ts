import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import type { Provider } from "next-auth/providers";
import { authenticateEmail } from "@/lib/accounts";
import {
  authSecret,
  googleEnabled,
} from "@/lib/auth-config";
import { ensureUser } from "@/lib/user-state";

const providers: Provider[] = [
  Credentials({
    id: "credentials",
    name: "Email",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email ?? "").trim();
      const password = String(credentials?.password ?? "");
      if (!email || !password) return null;
      const user = await authenticateEmail(email, password);
      if (!user) return null;
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
      };
    },
  }),
];

if (googleEnabled()) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret(),
  trustHost: true,
  providers,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user, account, profile }) {
      if (user?.id) token.sub = user.id;
      if (account?.providerAccountId && !token.sub) {
        token.sub = `${account.provider}:${account.providerAccountId}`;
      }
      if (profile && "email" in profile && profile.email) {
        token.email = profile.email as string;
      }
      if (user?.email) token.email = user.email;
      if (user?.name) token.name = user.name;
      if (user?.image) token.picture = user.image;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account }) {
      const id =
        user.id ||
        (account
          ? `${account.provider}:${account.providerAccountId}`
          : undefined);
      if (!id) return;
      await ensureUser({
        id,
        email: user.email,
        name: user.name,
        image: user.image,
      });
    },
  },
});
