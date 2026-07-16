import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "sage_session";

const ROLE_PREFIX: Record<string, string> = {
  ADMIN: "/admin",
  TUTOR: "/tutor",
  STUDENT: "/student",
};

async function readRole(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const secret = new TextEncoder().encode(process.env.SESSION_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return (payload.role as string) ?? null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = await readRole(request);

  const isAuthRoute = pathname === "/login" || pathname.startsWith("/accept-invite");
  const protectedPrefix = Object.values(ROLE_PREFIX).find((p) => pathname.startsWith(p));

  if (isAuthRoute && role) {
    return NextResponse.redirect(new URL(ROLE_PREFIX[role] ?? "/login", request.url));
  }

  if (protectedPrefix) {
    if (!role) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (ROLE_PREFIX[role] !== protectedPrefix) {
      return NextResponse.redirect(new URL(ROLE_PREFIX[role] ?? "/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/tutor/:path*", "/student/:path*", "/login", "/accept-invite"],
};
