import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const query = request.nextUrl.searchParams.get("q")?.trim();
  const archived = request.nextUrl.searchParams.get("archived");

  try {
    const messages = await getPrismaClient().contactSubmission.findMany({
      where: {
        ...(archived === "true" || archived === "false" ? { archived: archived === "true" } : {}),
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { email: { contains: query, mode: "insensitive" } },
                { subject: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ messages });
  } catch (error) {
    return serverErrorResponse("Could not load contact messages.", error);
  }
}
