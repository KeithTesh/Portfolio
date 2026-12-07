import { config } from "dotenv";
import { hash } from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: [".env.local", ".env"] });

async function seedAdmin() {
  const connectionString = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!connectionString || !email || !password) {
    throw new Error("Set DATABASE_URL, ADMIN_EMAIL, and ADMIN_PASSWORD before seeding the administrator.");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters. Choose a new password if needed.");
  }

  const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
  try {
    const passwordHash = await hash(password, 12);
    await prisma.adminUser.upsert({
      where: { email },
      create: {
        name: process.env.ADMIN_NAME?.trim() || "Portfolio Administrator",
        email,
        passwordHash,
        role: "ADMIN",
      },
      update: {
        passwordHash,
        role: "ADMIN",
      },
    });
    console.log("CMS administrator created or updated.");
  } finally {
    await prisma.$disconnect();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error("Administrator seed failed:", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
