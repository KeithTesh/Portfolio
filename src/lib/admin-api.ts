import "server-only";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getPrismaClient } from "@/lib/prisma";

export async function requireAdmin() {
  return getAdminSession();
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Authentication required." }, { status: 401 });
}

export function invalidRequestResponse(message = "Check the submitted fields.") {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function serverErrorResponse(message: string, error: unknown) {
  console.error(message, error instanceof Error ? error.message : "Unknown error");
  return NextResponse.json({ error: "The request could not be completed." }, { status: 500 });
}

export async function recordAdminActivity(
  adminUserId: string,
  action: string,
  entity: string,
  entityId: string | null,
  summary: string,
) {
  await getPrismaClient().auditLog.create({
    data: { adminUserId, action, entity, entityId, summary },
  });
}
