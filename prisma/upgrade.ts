/* eslint-disable no-console */
/**
 * Brings an existing database up to date with Rafid's bilingual and customization fields,
 * and adds sample experts when there are none. Safe to run repeatedly; never deletes data.
 * Run by scripts/build.mjs on hosted (MySQL) builds, or manually: npx tsx prisma/upgrade.ts
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { applyUpgrade } from "./rafid-data";

const db = new PrismaClient();

async function main() {
  if ((await db.category.count()) === 0) {
    console.log("Empty database; run the seed instead.");
    return;
  }
  const pw = process.env.SEED_DEMO_PASSWORD || (process.env.SEED_ADMIN_PASSWORD ? randomBytes(24).toString("base64url") : "Expert#2026");
  await applyUpgrade(db, await bcrypt.hash(pw, 11));
  console.log("Upgrade complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
