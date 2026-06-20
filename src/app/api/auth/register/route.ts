import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizeInput, isValidEmail } from "@/lib/validation";
import { withErrorHandler } from "@/lib/api-utils";
import { sendMail } from "@/lib/mail";
import logger from "@/lib/logger";
import crypto from "crypto";

function generateCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export const POST = withErrorHandler(async (req: Request) => {
  const body = await req.json();

  const name = sanitizeInput(body.name || "", 100);
  const email = sanitizeInput(body.email || "", 254).toLowerCase().trim();
  const phone = sanitizeInput(body.phone || "", 20);
  const phoneCode = sanitizeInput(body.phoneCode || "", 10);
  const role = body.role;

  if (!name || !email || !phone || !phoneCode) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return NextResponse.json({ error: "Email already exists" }, { status: 400 });
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      phoneCode,
      role: ["USER", "VENDOR", "ADMIN"].includes(role) ? role : "USER",
      emailVerified: false,
      isVerified: false,
    },
  });

  if (user.role === "VENDOR") {
    await prisma.vendor.create({
      data: {
        userId: user.id,
        businessName: `${name}'s Business`,
        approvalStatus: "PENDING",
      },
    });
    logger.info({ msg: "New vendor registered", userId: user.id, email: user.email });
  }

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.emailVerification.create({
    data: {
      email,
      code,
      type: "REGISTRATION",
      expiresAt,
    },
  });

  const mailResult = await sendMail({
    to: email,
    subject: "Verify Your Email - Hourlyplace",
    text: `Hello ${name},\n\nThank you for registering with Hourlyplace!\n\nYour verification code is: ${code}\n\nThis code will expire in 15 minutes.\n\nPlease enter this code to verify your email address and activate your account.\n\nThank you,\nHourlyplace Team`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #333;">Welcome to Hourlyplace!</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Thank you for registering${user.role === "VENDOR" ? " as a vendor" : ""}. Please use the verification code below to activate your account:</p>
        <div style="background: #f4f4f4; padding: 15px; border-radius: 5px; text-align: center; font-size: 2rem; font-weight: bold; letter-spacing: 8px; margin: 20px 0;">
          ${code}
        </div>
        <p>This code will expire in <strong>15 minutes</strong>.</p>
        <p>If you did not create an account, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee;">
        <p style="font-size: 0.8rem; color: #777;">&copy; ${new Date().getFullYear()} Hourlyplace. All rights reserved.</p>
      </div>
    `,
  });

  if (!mailResult.success) {
    logger.error({ msg: "Verification email failed to send", email, error: mailResult.error });
  }

  return NextResponse.json({
    message: "Registration successful. Please check your email for a verification code to activate your account.",
  });
});
