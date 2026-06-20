import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function log(level: string, msg: string, data?: Record<string, string>) {
  if (process.env.NODE_ENV !== "production") {
    const prefix = data ? Object.entries(data).map(([k, v]) => `${k}=${v}`).join(" ") : "";
    console[level === "error" ? "error" : "log"](`[proxy] ${msg}${prefix ? ` (${prefix})` : ""}`);
  }
}

export function proxy(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const path = request.nextUrl.pathname;

  if (path.startsWith("/dashboard")) {
    if (!token) {
      log("info", "Redirecting unauthenticated user", { from: path, to: "/login" });
      return NextResponse.redirect(new URL("/login", request.url));
    }
    log("info", "Dashboard access granted", { path });
  }

  if (path.startsWith("/admin")) {
    if (!token) {
      log("info", "Redirecting unauthenticated user", { from: path, to: "/login" });
      return NextResponse.redirect(new URL("/login", request.url));
    }
    log("info", "Admin access granted", { path });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
