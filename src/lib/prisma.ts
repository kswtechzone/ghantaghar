import { PrismaClient } from "@prisma/client";
import logger from "./logger";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const prismaClientSingleton = () => {
  logger.info("Initializing PrismaClient...");

  return new PrismaClient({
    log: process.env.NODE_ENV !== "production" ? ["warn", "error"] : ["error"],
  });
};

export const prisma =
  globalForPrisma.prisma || prismaClientSingleton();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
