import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/config";

export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  matcher: [
    // Run on every path EXCEPT static assets
    "/((?!_next/static|_next/image|favicon.ico|icons/|images/).*)",
  ],
};
