import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/jwt";
import { sanitizeInput, isValidEmail } from "@/lib/validation";
import { withErrorHandler } from "@/lib/api-utils";
import logger from "@/lib/logger";

export const POST = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const email = sanitizeInput(body.email || "", 254).toLowerCase().trim();
  const code = typeof body.code === "string" ? body.code.trim() : "";

  if (!email || !isValidEmail(email) || !code) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const verification = await prisma.emailVerification.findFirst({
    where: {
      email,
      code,
      type: "LOGIN",
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!verification) {
    return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await prisma.emailVerification.update({
    where: { id: verification.id },
    data: { usedAt: new Date() },
  });

  let currentRole = user.role;

  if (currentRole === "VENDOR") {
    const vendorProfile = await prisma.vendor.findUnique({ where: { userId: user.id } });
    if (!vendorProfile || vendorProfile.isArchived) {
      await prisma.user.update({ where: { id: user.id }, data: { role: "USER" } });
      currentRole = "USER";
      logger.info({ msg: "Vendor downgraded to USER", userId: user.id, reason: vendorProfile ? "archived" : "no profile" });
    }
  }

  const token = signToken({ userId: user.id, role: currentRole });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "";
  if (ip && ip !== "127.0.0.1" && ip !== "::1") {
    fetch(`https://ipwho.is/${ip}?fields=country_code`)
      .then(res => res.json())
      .then(async data => {
        if (data?.country_code) {
          await prisma.user.update({ where: { id: user.id }, data: { lastCountryCode: data.country_code } });
        }
      }).catch(e => logger.error({ msg: "Login geo-track failed", error: e.message }));
  }

  logger.info({ msg: "Login successful via OTP", userId: user.id, email: user.email, role: currentRole });

  const response = NextResponse.json({
    message: "Login successful",
    user: { id: user.id, name: user.name, email: user.email, role: currentRole, lastCountryCode: user.lastCountryCode },
  });

  response.cookies.set("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24,
    path: "/",
  });

  return response;
});
