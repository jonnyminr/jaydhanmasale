import NextAuth from "next-auth";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const PUBLIC_ASSET_PREFIXES = [
  "/_next",
  "/images",
  "/favicon.ico",
  "/icon.svg",
  "/robots.txt",
  "/sitemap.xml",
];

const PUBLIC_STOREFRONT_PREFIXES = [
  "/shop",
  "/products",
  "/cart",
  "/policies",
  "/contact",
];

function isPublicStorefrontPath(pathname: string): boolean {
  if (pathname === "/") return true;
  if (
    PUBLIC_STOREFRONT_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return true;
  }
  return false;
}

const protectedHandler = auth((req) => {
  const { pathname, search } = req.nextUrl;

  if (
    pathname === "/admin-login" ||
    pathname.startsWith("/api/auth") ||
    pathname === "/api/webhooks/razorpay" ||
    pathname === "/api/realtime/stock" ||
    pathname === "/api/ai/spice-pairing" ||
    pathname === "/api/ingredients"
  ) {
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    return NextResponse.redirect(new URL("/admin-login", req.url));
  }

  const sessionUser = req.auth?.user;

  // Unauthenticated access to protected API routes -> 401 JSON
  if (!sessionUser && pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  // Admin-only protection for /admin and /api/admin/*
  const isAdminApi = pathname.startsWith("/api/admin");
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  if (!sessionUser && isAdminPage) {
    const adminLoginUrl = new URL("/admin-login", req.url);
    adminLoginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(adminLoginUrl);
  }

  // Unauthenticated access to checkout/orders/account/create-your-masala -> redirect with login modal open
  if (!sessionUser) {
    const landingPath = pathname.startsWith("/checkout") ? "/cart" : "/";
    const redirectUrl = new URL(landingPath, req.url);
    redirectUrl.searchParams.set("login", "1");
    redirectUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(redirectUrl);
  }

  if ((isAdminApi || isAdminPage) && sessionUser.role !== "ADMIN") {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    return NextResponse.rewrite(new URL("/forbidden", req.url), {
      status: 403,
    });
  }

  return NextResponse.next();
});

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const { pathname } = req.nextUrl;

  if (
    isPublicStorefrontPath(pathname) ||
    PUBLIC_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  return (
    protectedHandler as unknown as (
      request: NextRequest,
      ctx: NextFetchEvent
    ) => ReturnType<typeof NextResponse.next>
  )(req, event);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|images|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)",
  ],
};
