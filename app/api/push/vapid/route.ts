import { NextResponse } from "next/server";

import { getVapidKeys } from "@/lib/push";

export const runtime = "nodejs";

export async function GET() {
  const keys = getVapidKeys();

  return NextResponse.json({
    publicKey: keys.publicKey,
  });
}