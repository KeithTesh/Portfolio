import { compare } from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminSession } from "@/lib/admin-auth";
import { protectRequest } from "@/lib/arcjet";
import { getPrismaClient } from "@/lib/prisma";

const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(200),
  remember: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  const protection = await protectRequest(request, "login");
  if (!protection.configured) {
    return NextResponse.json({ error: "Login protection is not configured." }, { status: 503 });
  }
  if (protection.denied) {
    return NextResponse.json({ error: "Too many or suspicious login attempts." }, { status: 429 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "CMS authentication is not configured." }, { status: 503 });
  }

  try {
    const user = await getPrismaClient().adminUser.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });
    const isValid =
      user?.role === "ADMIN" && (await compare(parsed.data.password, user.passwordHash));

    if (!user || !isValid) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    await createAdminSession(user.id, parsed.data.remember);
    return NextResponse.json({ ok: true });
  } catch {
    console.error("CMS login failed.");
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 503 });
  }
}
