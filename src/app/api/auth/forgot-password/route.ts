import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { sendMail } from "@/lib/mail";
import { sanitizeInput, isValidEmail } from "@/lib/validation";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = sanitizeInput(body.email || "", 254).toLowerCase();

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Please provide a valid email address" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // To prevent user enumeration, we don't reveal if the user exists or not.
    // However, we only perform the actual logic if they do.
    if (user) {
      // Generate a temporary 10-character password
      const tempPassword = crypto.randomBytes(5).toString("hex"); // 10 chars
      const passwordHash = await bcrypt.hash(tempPassword, 12);

      // Update user password
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });

      // Send the email
      const mailResult = await sendMail({
        to: email,
        subject: "Your Temporary Password - Hourlyplace",
        text: `Hello ${user.name},\n\nYou have requested a password reset. Your temporary password is: ${tempPassword}\n\nPlease log in and change your password immediately for security reasons.\n\nThank you,\nHourlyplace Team`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #333;">Password Reset</h2>
            <p>Hello <strong>${user.name}</strong>,</p>
            <p>You have requested a password reset for your Hourlyplace account.</p>
            <div style="background: #f4f4f4; padding: 15px; border-radius: 5px; text-align: center; font-size: 1.2rem; font-weight: bold; margin: 20px 0;">
              ${tempPassword}
            </div>
            <p>Please log in using this temporary password and <strong>change it immediately</strong> from your profile settings.</p>
            <p>If you did not request this, please ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #eee;">
            <p style="font-size: 0.8rem; color: #777;">&copy; ${new Date().getFullYear()} Hourlyplace. All rights reserved.</p>
          </div>
        `,
      });

      if (!mailResult.success) {
        console.error("Mail sending failed:", mailResult.error);
        // We still return success to the UI to avoid enumeration, 
        // but it might be better to log this.
      }
    }

    return NextResponse.json({ 
      message: "If an account exists with this email, a temporary password has been sent." 
    });

  } catch (error) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
