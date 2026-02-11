import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { apiResponse } from "@/lib/utils";

/**
 * Debug endpoint to check authentication status and cookie configuration
 * Remove this in production or protect it with admin-only access
 */
export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("cartivox-session");
  
  const debugInfo = {
    environment: process.env.NODE_ENV,
    hasToken: !!token,
    tokenValue: token?.value ? `${token.value.substring(0, 20)}...` : null,
    cookieAttributes: token ? {
      httpOnly: token.httpOnly,
      secure: token.secure,
      sameSite: token.sameSite,
      path: token.path,
    } : null,
    requestHeaders: {
      cookie: request.headers.get("cookie") ? "present" : "missing",
      origin: request.headers.get("origin"),
      referer: request.headers.get("referer"),
    },
    jwtSecretConfigured: !!process.env.JWT_SECRET,
    appUrl: process.env.NEXT_PUBLIC_APP_URL,
  };

  // Try to verify token if present
  if (token?.value) {
    const payload = await verifyToken(token.value);
    debugInfo.tokenValid = !!payload;
    debugInfo.tokenPayload = payload ? {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      exp: payload.exp,
    } : null;
  }

  return apiResponse(debugInfo);
}
