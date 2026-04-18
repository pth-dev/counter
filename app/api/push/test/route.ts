import { NextResponse } from "next/server";
import type { PushSubscription as WebPushSubscription } from "web-push";

import { configureWebPush, webpush } from "@/lib/push";

export const runtime = "nodejs";

type TestPushBody = {
  subscription?: WebPushSubscription;
  daysElapsed?: number;
  badgeCount?: number;
  targetDate?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TestPushBody;

    if (!body.subscription) {
      return NextResponse.json(
        { error: "Missing subscription" },
        { status: 400 },
      );
    }

    configureWebPush();

    const days =
      typeof body.daysElapsed === "number" && Number.isFinite(body.daysElapsed)
        ? body.daysElapsed
        : 0;
    const badgeCount =
      typeof body.badgeCount === "number" && Number.isFinite(body.badgeCount)
        ? body.badgeCount
        : days;
    const title = "Day Counter Reminder";
    const message = `You are on day ${days} since ${body.targetDate ?? "your selected date"}.`;

    await webpush.sendNotification(
      body.subscription,
      JSON.stringify({
        title,
        message,
        badgeCount,
        url: "/",
      }),
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to send test push",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}