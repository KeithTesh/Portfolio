import { createSign } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

type GoogleTokenResponse = { access_token?: string; error?: string };
type GoogleReportResponse = {
  rows?: { dimensionValues?: { value?: string }[]; metricValues?: { value?: string }[] }[];
};

function base64Url(value: string) {
  return Buffer.from(value).toString("base64url");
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
  const tokenResult: unknown = await tokenResponse.json();
  if (!tokenResponse.ok || !tokenResult || typeof tokenResult !== "object" || !("access_token" in tokenResult) || typeof tokenResult.access_token !== "string") {
    throw new Error("Google did not issue an analytics access token.");
  }
  return (tokenResult as GoogleTokenResponse).access_token!;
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
  const result: unknown = await response.json();
  if (!response.ok || !result || typeof result !== "object") {
    throw new Error("Google Analytics did not return a valid report.");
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
    return serverErrorResponse("Could not retrieve the Google Analytics report.", error);
  }
}
