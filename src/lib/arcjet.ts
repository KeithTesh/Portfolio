import arcjet, { detectBot, fixedWindow, shield } from "@arcjet/next";
import type { NextRequest } from "next/server";

type ProtectionScope = "login" | "contact";

const globalForArcjet = globalThis as typeof globalThis & {
  arcjetClients?: Partial<Record<ProtectionScope, ReturnType<typeof arcjet>>>;
};

export async function protectRequest(request: NextRequest, scope: ProtectionScope) {
  const key = process.env.ARCJET_KEY;
  if (!key || !key.startsWith("ajkey_")) {
    return { configured: false as const, denied: false };
  }

  const clients = (globalForArcjet.arcjetClients ??= {});
  const client =
    clients[scope] ??
    (clients[scope] = arcjet({
      key,
      rules: [
        shield({ mode: "LIVE" }),
        ...(scope === "contact" ? [detectBot({ mode: "LIVE", allow: [] })] : []),
        fixedWindow({
          mode: "LIVE",
          characteristics: ["ip.src"],
          window: scope === "login" ? "5m" : "10m",
          max: scope === "login" ? 5 : 5,
        }),
      ],
    }));

  try {
    const decision = await client.protect(request);
    return { configured: true as const, denied: decision.isDenied() };
  } catch {
    console.error("Arcjet request protection failed.");
    return { configured: true as const, denied: true };
  }
}
