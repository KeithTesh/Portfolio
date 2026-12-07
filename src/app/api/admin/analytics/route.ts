import { createSign } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/admin-api";

type GoogleReportResponse = {
  rows?: { dimensionValues?: { value?: string }[]; metricValues?: { value?: string }[] }[];
};

class GoogleProviderError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "GoogleProviderError";
  }
}

function base64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

function googleErrorMessage(result: unknown) {
  if (!result || typeof result !== "object" || Array.isArray(result)) return null;
  const payload = result as Record<string, unknown>;
  if (typeof payload.error_description === "string") return payload.error_description;
  if (typeof payload.error === "string") return payload.error;
  if (!payload.error || typeof payload.error !== "object" || Array.isArray(payload.error)) return null;

  const providerError = payload.error as Record<string, unknown>;
  const code = typeof providerError.code === "number" ? `HTTP ${providerError.code}` : null;
  const status = typeof providerError.status === "string" ? providerError.status : null;
  const message = typeof providerError.message === "string" ? providerError.message : null;
  return [status, code, message].filter(Boolean).join(": ") || null;
}

async function createAccessToken(clientEmail: string, privateKey: string) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64Url(JSON.stringify({
    iss: clientEmail,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const unsignedToken = `${header}.${claims}`;
  const signature = createSign("RSA-SHA256")
    .update(unsignedToken)
    .sign(privateKey.replace(/\\n/g, "\n"), "base64url");
  const assertion = `${unsignedToken}.${signature}`;

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const tokenResult: unknown = await tokenResponse.json().catch(() => null);
  if (
    !tokenResponse.ok ||
    !tokenResult ||
    typeof tokenResult !== "object" ||
    !("access_token" in tokenResult) ||
    typeof tokenResult.access_token !== "string"
  ) {
    throw new GoogleProviderError(
      tokenResponse.status,
      googleErrorMessage(tokenResult) ?? "Google OAuth did not return an access token.",
    );
  }
  return tokenResult.access_token;
}

async function runReport(accessToken: string, propertyId: string, body: object) {
  const response = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    },
  );
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new GoogleProviderError(
      response.status,
      googleErrorMessage(result) ?? "Google Analytics returned no error details.",
    );
  }
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("Google Analytics returned an invalid report response.");
  }
  return result as GoogleReportResponse;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const propertyId = process.env.GA4_PROPERTY_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();
  if (!propertyId || !clientEmail || !privateKey) {
    return NextResponse.json({
      configured: false,
      provider: "Google Analytics 4",
      message: "Add GA4_PROPERTY_ID and a Google service account with Analytics Viewer access.",
    });
  }

  try {
    const accessToken = await createAccessToken(clientEmail, privateKey);
    const [totals, pages] = await Promise.all([
      runReport(accessToken, propertyId, {
        dateRanges: [{ startDate: "28daysAgo", endDate: "today" }],
        metrics: [{ name: "sessions" }, { name: "activeUsers" }, { name: "screenPageViews" }],
        limit: 1,
      }),
      runReport(accessToken, propertyId, {
        dateRanges: [{ startDate: "28daysAgo", endDate: "today" }],
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 10,
      }),
    ]);

    const metricValues = totals.rows?.[0]?.metricValues ?? [];
    const topPages = (pages.rows ?? []).flatMap((row) => {
      const path = row.dimensionValues?.[0]?.value;
      const views = Number(row.metricValues?.[0]?.value);
      return path && Number.isFinite(views) ? [{ path, views }] : [];
    });

    return NextResponse.json({
      configured: true,
      provider: "Google Analytics 4",
      message: "Real report from Google Analytics Data API for the last 28 days.",
      metrics: {
        sessions: Number(metricValues[0]?.value ?? 0),
        active_users: Number(metricValues[1]?.value ?? 0),
        page_views: Number(metricValues[2]?.value ?? 0),
      },
      topPages,
    });
  } catch (error) {
    if (error instanceof GoogleProviderError) {
      const message = `Google Analytics request failed (HTTP ${error.status}): ${error.message}`;
      console.error("Could not retrieve the Google Analytics report.", message);
      return NextResponse.json({ error: message }, { status: 502 });
    }
    console.error(
      "Could not retrieve the Google Analytics report.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Google Analytics could not generate the report. Check the Vercel function logs." },
      { status: 500 },
    );
  }
}
