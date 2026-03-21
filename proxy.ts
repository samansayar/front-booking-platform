import { NextRequest, NextResponse } from "next/server";
import { fetchApi } from "./lib/api";

const AUTH_COOKIE = "booking_token";

function hasToken(request: NextRequest): boolean {
  return Boolean(request.cookies.get(AUTH_COOKIE)?.value);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthPage = pathname === "/auth";
  const isDashboard = pathname.startsWith("/dashboard");

  const authenticated = hasToken(request);

  if (isDashboard && !authenticated) {
    const loginUrl = new URL("/auth", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && authenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (authenticated) {
    const result = await fetchApi("/api/v1/onboarding/responses/me", {
      token: request.cookies.get(AUTH_COOKIE)?.value,
    });

    const res = await result.json();
    console.log({ res });

    if (res.length === 0) {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    } else {
        return NextResponse.next();
    }
  }


  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth"],
};
