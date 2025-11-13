import { NextRequest, NextResponse } from "next/server";

import { buildTelegramMessage } from "@/lib/message";
import { fetchHighIntensityNews } from "@/lib/news";
import { assertConfig } from "@/lib/config";
import { sendTelegramMessage } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let payload: { limit?: number; dryRun?: boolean } | undefined;
  try {
    payload = await request.json();
  } catch {
    payload = undefined;
  }

  const limit = clamp(
    typeof payload?.limit === "number" ? payload.limit : 5,
    1,
    10
  );
  const dryRun = Boolean(payload?.dryRun);

  try {
    if (!dryRun) {
      assertConfig();
    }

    const articles = await fetchHighIntensityNews(limit);

    if (!articles.length) {
      return NextResponse.json(
        {
          dispatched: false,
          dryRun,
          articles,
          reason: "No high-intensity crude oil news detected.",
        },
        { status: 200 }
      );
    }

    const message = buildTelegramMessage(articles);

    if (dryRun) {
      return NextResponse.json(
        {
          dispatched: false,
          dryRun: true,
          articles,
          messagePreview: message,
        },
        { status: 200 }
      );
    }

    const dispatchResult = await sendTelegramMessage(message);

    return NextResponse.json(
      {
        dispatched: true,
        articles,
        telegram: dispatchResult,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        dispatched: false,
        dryRun,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
