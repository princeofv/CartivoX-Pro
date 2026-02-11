import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-change-in-production"
);

const isDevelopment = process.env.NODE_ENV === "development";

const protectedRoutes = ["/account", "/checkout"];
const adminRoutes = ["/admin"];
const authRoutes = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("cartivox-session")?.value;

  let user: { userId: string; email: string; role: string } | null = null;
  let shouldClearCookie = false;

  // Debug logging for development
  if (isDevelopment) {
    console.log("[Middleware] Path:", pathname);
    console.log("[Middleware] Token exists:", !!token);
  }

  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      user = payload as unknown as { userId: string; email: string; role: string };
      if (isDevelopment) {
        console.log("[Middleware] User authenticated:", user?.email, "Role:", user?.role);
      }
    } catch (error) {
      // Token invalid or expired - clear it
      user = null;
      shouldClearCookie = true;
      console.error("[Middleware] JWT verification failed:", error);
    }
  }

  // Redirect authenticated users away from auth pages
  if (authRoutes.some((route) => pathname.startsWith(route)) && user) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protect customer routes
  if (protectedRoutes.some((route) => pathname.startsWith(route)) && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    if (shouldClearCookie) {
      response.cookies.delete("cartivox-session");
    }
    return response;
  }

  // Protect admin routes
  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (!user) {
      const response = NextResponse.redirect(new URL("/login", request.url));
      if (shouldClearCookie) {
        response.cookies.delete("cartivox-session");
      }
      return response;
    }
    if (user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/account/:path*",
    "/checkout/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
