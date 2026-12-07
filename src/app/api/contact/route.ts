import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import { protectRequest } from "@/lib/arcjet";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(2).max(180),
  message: z.string().trim().min(10).max(5000),
});

export async function POST(request: NextRequest) {
  const protection = await protectRequest(request, "contact");
  if (!protection.configured) {
    return NextResponse.json({ error:"Contact protection is not configured." }, { status:503 });
  }
  if (protection.denied) {
    return NextResponse.json({ error:"This request was blocked. Please try again later." }, { status:429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error:"Invalid form submission" }, { status:400 });

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error:"Contact storage is not configured yet." }, { status:503 });
  }

  let submission;
  try {
    submission = await getPrismaClient().contactSubmission.create({ data: parsed.data });
  } catch {
    console.error("Could not save contact submission.");
    return NextResponse.json({ error:"Unable to store your message right now." }, { status:503 });
  }

  let notificationSent = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
        to: process.env.CONTACT_TO_EMAIL ?? "keithtesh@gmail.com",
        subject: `[Portfolio] ${parsed.data.subject}`,
        text: `From: ${parsed.data.name} <${parsed.data.email}>\n\n${parsed.data.message}`,
      });
      if (error) {
        console.error("Contact notification could not be sent", error.message);
      } else {
        notificationSent = true;
      }
    } catch {
      console.error("Contact notification could not be sent.");
    }
  }
  return NextResponse.json({ ok:true, id:submission.id, notificationSent }, { status:201 });
}
