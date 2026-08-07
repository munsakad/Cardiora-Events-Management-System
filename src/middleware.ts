import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// UX convenience only — see src/lib/authorize.ts for the real boundary.
export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (path.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (path.startsWith("/organizer") && path !== "/organizer/apply") {
      const ok = token?.role === "ADMIN" || (token?.role === "ORGANIZER" && token?.organizerStatus === "APPROVED");
      if (!ok) return NextResponse.redirect(new URL("/organizer/apply", req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: { authorized: ({ token }) => !!token },
    pages: { signIn: "/login" },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/organizer/:path*", "/account/:path*"],
};
