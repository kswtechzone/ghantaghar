import logger from "./lib/logger";

export async function register() {
  if (process.env.NEXT_RUNTIME === "edge") return;

  logger.info("============================================");
  logger.info(`Server starting...`);
  logger.info(`Node environment: ${process.env.NODE_ENV}`);

  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.$connect();
    logger.info(`Database connected via Prisma`);
  } catch (error: any) {
    logger.error({ msg: "Database connection failed", error: error.message });
  }

  logger.info("============================================");
}
