import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "sage_session";

const ROLE_PREFIX: Record<string, string> = {
  ADMIN: "/admin",
  TUTOR: "/tutor",
  STUDENT: "/student",
};

async function readValidRole(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  let userId: string;
  try {
    const secret = new TextEncoder().encode(process.env.SESSION_SECRET);
    const { payload } = await jwtVerify(token, secret);
    userId = payload.userId as string;
  } catch {
    return null;
  }

  // The JWT can outlive the account it points to (deactivated, deleted, or
  // role-changed after the session was issued) — confirm against the DB on
  // every request rather than trusting the token's cached role, so a stale
  // cookie can't bounce the user in an infinite redirect loop.
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.status === "INACTIVE") return null;

  return user.role;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = await readValidRole(request);

  const isAuthRoute = pathname === "/login" || pathname.startsWith("/accept-invite");
  const protectedPrefix = Object.values(ROLE_PREFIX).find((p) => pathname.startsWith(p));

  if (isAuthRoute) {
    if (role) {
      return NextResponse.redirect(new URL(ROLE_PREFIX[role] ?? "/login", request.url));
    }
    return clearStaleSession(request);
  }

  if (protectedPrefix) {
    if (!role) {
      return clearStaleSession(request, "/login");
    }
    if (ROLE_PREFIX[role] !== protectedPrefix) {
      return NextResponse.redirect(new URL(ROLE_PREFIX[role] ?? "/login", request.url));
    }
  }

  return NextResponse.next();
}

function clearStaleSession(request: NextRequest, redirectTo?: string) {
  const response = redirectTo
    ? NextResponse.redirect(new URL(redirectTo, request.url))
    : NextResponse.next();
  if (request.cookies.get(SESSION_COOKIE)) {
    response.cookies.delete(SESSION_COOKIE);
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/tutor/:path*", "/student/:path*", "/login", "/accept-invite"],
};
