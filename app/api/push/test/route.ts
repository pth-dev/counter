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

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPushSubscriptionPayload(value: unknown): value is WebPushSubscription {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as {
    endpoint?: unknown;
    keys?: {
      p256dh?: unknown;
      auth?: unknown;
    };
  };

  return (
    typeof candidate.endpoint === "string" &&
    candidate.endpoint.length > 0 &&
    typeof candidate.keys?.p256dh === "string" &&
    candidate.keys.p256dh.length > 0 &&
    typeof candidate.keys.auth === "string" &&
    candidate.keys.auth.length > 0
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TestPushBody;

    if (!isPushSubscriptionPayload(body.subscription)) {
      return NextResponse.json(
        { error: "Invalid subscription payload" },
        { status: 400 },
      );
    }

    if (body.daysElapsed !== undefined && !isFiniteNumber(body.daysElapsed)) {
      return NextResponse.json(
        { error: "Invalid daysElapsed" },
        { status: 400 },
      );
    }

    if (body.badgeCount !== undefined && !isFiniteNumber(body.badgeCount)) {
      return NextResponse.json(
        { error: "Invalid badgeCount" },
        { status: 400 },
      );
    }

    const normalizedTargetDate =
      typeof body.targetDate === "string" && body.targetDate.trim().length > 0
        ? body.targetDate.trim()
        : undefined;

    if (normalizedTargetDate && !ISO_DATE_PATTERN.test(normalizedTargetDate)) {
      return NextResponse.json(
        { error: "Invalid targetDate format" },
        { status: 400 },
      );
    }

    configureWebPush();

    const days = isFiniteNumber(body.daysElapsed) ? Math.max(0, Math.trunc(body.daysElapsed)) : 0;
    const badgeCount = isFiniteNumber(body.badgeCount)
      ? Math.max(0, Math.trunc(body.badgeCount))
      : days;
    const title = "Day Counter Reminder";
    const message = `You are on day ${days} since ${normalizedTargetDate ?? "your selected date"}.`;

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