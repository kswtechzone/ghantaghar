import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizeInput, isValidEmail } from "@/lib/validation";
import { sendMail } from "@/lib/mail";
import { withErrorHandler } from "@/lib/api-utils";
import logger from "@/lib/logger";
import crypto from "crypto";

function generateCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export const POST = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const email = sanitizeInput(body.email || "", 254).toLowerCase().trim();

  if (!email || !isValidEmail(email)) {
    return NextResponse.json({ error: "Please provide a valid email address" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return NextResponse.json({ error: "No account found with this email" }, { status: 404 });
  }

  if (!user.emailVerified) {
    return NextResponse.json({ error: "Please verify your email first. Check your inbox for the verification code." }, { status: 403 });
  }

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.emailVerification.create({
    data: { email, code, type: "LOGIN", expiresAt },
  });

  const mailResult = await sendMail({
    to: email,
    subject: "Your Login Code - Hourlyplace",
    text: `Hello ${user.name},\n\nYour login verification code is: ${code}\n\nThis code will expire in 15 minutes.\n\nIf you did not request this, please ignore this email.\n\nThank you,\nHourlyplace Team`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #333;">Login Verification</h2>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>Use the verification code below to log in to your account:</p>
        <div style="background: #f4f4f4; padding: 15px; border-radius: 5px; text-align: center; font-size: 2rem; font-weight: bold; letter-spacing: 8px; margin: 20px 0;">
          ${code}
        </div>
        <p>This code will expire in <strong>15 minutes</strong>.</p>
        <p>If you did not request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee;">
        <p style="font-size: 0.8rem; color: #777;">&copy; ${new Date().getFullYear()} Hourlyplace. All rights reserved.</p>
      </div>
    `,
  });

  if (!mailResult.success) {
    logger.error({ msg: "Login OTP email failed to send", email, error: mailResult.error });
  }

  return NextResponse.json({ message: "Verification code sent to your email." });
});
