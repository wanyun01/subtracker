import { PrismaClient } from "@prisma/client";

// 開發模式熱重載時重複使用同一個 PrismaClient，避免連線數爆增
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
