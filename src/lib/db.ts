import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// MySQL on "localhost" may resolve to IPv6 (::1); force IPv4 loopback for TCP.
const url = process.env.DATABASE_URL?.replace("@localhost:", "@127.0.0.1:");

export const db = globalForPrisma.prisma ?? new PrismaClient({ log: ["error"], ...(url ? { datasources: { db: { url } } } : {}) });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
