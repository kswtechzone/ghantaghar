import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Using the edge runtime compatible JWT decoding logic here might be better 
// but for simplicity in Next.js Middleware we typically rely on `jose`
// because `jsonwebtoken` node modules can't run on the Edge runtime.
// Let's implement a naive but effective middleware that redirects 
// people without an auth_token cookie to login. Role checks can be done inside the Server Components or API Routes.

export function proxy(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const path = request.nextUrl.pathname;

  // Protect Dashboard routes
  if (path.startsWith("/dashboard")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // Same for admin routes
  if (path.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    // We will verify ADMIN role specifically within the /admin server components
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
