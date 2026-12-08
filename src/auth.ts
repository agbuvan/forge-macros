import NextAuth from "next-auth";
import Apple from "next-auth/providers/apple";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import type { Provider } from "next-auth/providers";
import {
  appleEnabled,
  authSecret,
  googleEnabled,
  oauthConfigured,
} from "@/lib/auth-config";
import { ensureUser } from "@/lib/user-state";

const providers: Provider[] = [];

if (googleEnabled()) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  );
}

if (appleEnabled()) {
  providers.push(
    Apple({
      clientId: process.env.AUTH_APPLE_ID!,
      clientSecret: process.env.AUTH_APPLE_SECRET!,
    }),
  );
}

// Auth.js requires ≥1 provider; unused placeholder when OAuth secrets are absent.
if (!oauthConfigured()) {
  providers.push(
    Credentials({
      id: "offline",
      name: "Offline",
      credentials: {},
      authorize: () => null,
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
