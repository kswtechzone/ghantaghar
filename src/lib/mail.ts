import nodemailer from "nodemailer";
import logger from "./logger";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendMail({ to, subject, text, html }: { to: string; subject: string; text: string; html?: string }) {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      text,
      html,
    });
    logger.info({ msg: "Email sent", to, subject, messageId: info.messageId });
    return { success: true, messageId: info.messageId };
  } catch (error: any) {
    logger.error({ msg: "Mail send failed", to, subject, error: error.message });
    return { success: false, error };
  }
}
