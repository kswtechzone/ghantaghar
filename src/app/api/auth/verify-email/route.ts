import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/jwt";
import { withErrorHandler } from "@/lib/api-utils";
import logger from "@/lib/logger";

export const POST = withErrorHandler(async (req: Request) => {
  const { email, code } = await req.json();

  if (!email || !code) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const verification = await prisma.emailVerification.findFirst({
    where: {
      email: email.toLowerCase().trim(),
      code,
      type: "REGISTRATION",
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!verification) {
    return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.emailVerification.update({
      where: { id: verification.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { email: email.toLowerCase().trim() },
      data: { emailVerified: true },
    }),
  ]);

  const token = signToken({ userId: user.id, role: user.role });

  logger.info({ msg: "Email verified successfully, user logged in", userId: user.id, email });

  const response = NextResponse.json({
    message: "Email verified successfully",
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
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
