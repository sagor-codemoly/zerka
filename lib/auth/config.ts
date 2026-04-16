import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/types/role";

/**
 * Edge-safe Auth.js config — no DB / bcrypt imports.
 * Used by middleware (Edge runtime) and composed by lib/auth/full.ts (Node).
 */
export const authConfig = {
  session: { strategy: "jwt" },
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [], // actual Credentials provider lives in lib/auth/full.ts
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as { id: string }).id;
        token.role = (user as { role: Role }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;
      const pathname = nextUrl.pathname;

      const isAuthRoute =
        pathname.startsWith("/login") || pathname.startsWith("/register");
      const isAdminRoute = pathname.startsWith("/admin");
      const isApiAdmin = pathname.startsWith("/api/admin");
      const isApi = pathname.startsWith("/api");
      const isPublicAsset =
        pathname === "/" ||
        pathname.startsWith("/_next") ||
        pathname.startsWith("/favicon") ||
        pathname.startsWith("/icons");

      if (isAuthRoute) {
        if (isLoggedIn) return Response.redirect(new URL("/home", nextUrl));
        return true;
      }

      if (isApi) {
        if (pathname.startsWith("/api/auth")) return true;
        if (pathname.startsWith("/api/health")) return true;
        if (isApiAdmin) {
          if (!isLoggedIn) return false;
          if (role !== "admin" && role !== "superadmin") return false;
        }
        return isLoggedIn;
      }

      if (isAdminRoute) {
        if (!isLoggedIn) return Response.redirect(new URL("/login", nextUrl));
        if (role !== "admin" && role !== "superadmin") {
          return Response.redirect(new URL("/home", nextUrl));
        }
        return true;
      }

      if (isPublicAsset) return true;

      if (!isLoggedIn) return Response.redirect(new URL("/login", nextUrl));
      return true;
    },
  },
} satisfies NextAuthConfig;
