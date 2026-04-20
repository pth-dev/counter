"use client";

import { useEffect, useMemo, useState } from "react";

import { MS_PER_DAY, parseInputDate, startOfDay } from "@/features/couple/lib/utils";
import type { CoupleResult } from "@/features/couple/model/types";

type UseCoupleCounterArgs = {
  startDate: string;
  invalidDateLabel: string;
  futureDateLabel: string;
};

export type UseCoupleCounterResult = {
  result: CoupleResult;
  progressDegrees: number;
  today: string;
};

function formatDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function useCoupleCounter({
  startDate,
  invalidDateLabel,
  futureDateLabel,
}: UseCoupleCounterArgs): UseCoupleCounterResult {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const today = useMemo(() => formatDateInputValue(now), [now]);

  const result = useMemo<CoupleResult>(() => {
    const parsedTarget = parseInputDate(startDate);

    if (!parsedTarget) {
      return { days: 0, error: invalidDateLabel };
    }

    const todayStart = startOfDay(now);
    const targetStart = startOfDay(parsedTarget);

    if (targetStart.getTime() > todayStart.getTime()) {
      return { days: 0, error: futureDateLabel };
    }

    const days = Math.floor((todayStart.getTime() - targetStart.getTime()) / MS_PER_DAY);
    return { days, error: "" };
  }, [futureDateLabel, invalidDateLabel, now, startDate]);

  const progressDegrees = useMemo(() => {
    const normalized = ((result.days % 100) + 100) % 100;
    return (normalized / 100) * 360;
  }, [result.days]);

  return {
    result,
    progressDegrees,
    today,
  };
}
