import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signToken } from "@/lib/jwt";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (!isValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    let currentRole = user.role;

    // Security Check: If they are a VENDOR, ensure they have a valid business profile
    if (currentRole === "VENDOR") {
      const vendorProfile = await prisma.vendor.findUnique({
        where: { userId: user.id }
      });

      if (!vendorProfile || vendorProfile.isArchived) {
        // Downgrade if profile is missing or archived
        await prisma.user.update({
          where: { id: user.id },
          data: { role: "USER" }
        });
        currentRole = "USER";
      }
    }

    const token = signToken({ userId: user.id, role: currentRole });

    // Track login location (IP-based)
    const headersList = req.headers;
    const ip = headersList.get("x-forwarded-for")?.split(",")[0].trim() || "";
    if (ip && ip !== "127.0.0.1" && ip !== "::1") {
      try {
        // Simple async lookup - don't let it block login too long
        fetch(`https://ipwho.is/${ip}?fields=country_code`)
          .then(res => res.json())
          .then(async data => {
            if (data?.country_code) {
              await prisma.user.update({
                where: { id: user.id },
                data: { lastCountryCode: data.country_code }
              });
            }
          }).catch(e => console.error("Login geo-track failed:", e));
      } catch (e) { /* ignore */ }
    }

    const response = NextResponse.json({
      message: "Login successful",
      user: { id: user.id, name: user.name, email: user.email, role: user.role, lastCountryCode: user.lastCountryCode },
    });

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
