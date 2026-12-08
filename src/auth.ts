import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import type { Provider } from "next-auth/providers";
import { authenticateEmail } from "@/lib/accounts";
import { authSecret, googleEnabled } from "@/lib/auth-config";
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
      const email = String(credentials?.email ?? "")
        .trim()
        .toLowerCase()
        .slice(0, 254);
      const password = String(credentials?.password ?? "").slice(0, 128);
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
      allowDangerousEmailAccountLinking: false,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret(),
  trustHost: true,
  providers,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 14, // 14 days
    updateAge: 60 * 60 * 24, // refresh daily
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-authjs.session-token"
          : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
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
        token.email = String(profile.email).slice(0, 254);
      }
      if (user?.email) token.email = String(user.email).slice(0, 254);
      if (user?.name) token.name = String(user.name).slice(0, 80);
      if (user?.image) token.picture = String(user.image).slice(0, 500);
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
