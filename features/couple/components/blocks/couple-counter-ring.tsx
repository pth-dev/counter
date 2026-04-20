import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const COUNTUP_DAY_KEY_STORAGE = "day-counter:last-countup-day";
const MIN_COUNTUP_DURATION = 3000;
const MAX_COUNTUP_DURATION = 5000;

function getLocalDayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getCountupDuration(days: number) {
  const magnitudeFactor = Math.log10(days + 1) * 900;
  const duration = MIN_COUNTUP_DURATION + magnitudeFactor;

  return Math.min(MAX_COUNTUP_DURATION, Math.max(MIN_COUNTUP_DURATION, duration));
}

type CoupleCounterRingProps = {
  progressDegrees: number;
  hasError: boolean;
  days: number;
  relationshipLabel: string;
  invalidLabel: string;
  dayUnit: string;
};

export function CoupleCounterRing({
  progressDegrees,
  hasError,
  days,
  relationshipLabel,
  invalidLabel,
  dayUnit,
}: CoupleCounterRingProps) {
  const reduceMotion = useReducedMotion();
  const [displayDays, setDisplayDays] = useState(days);
  const animationFrameRef = useRef<number | null>(null);
  const dayKey = useMemo(() => getLocalDayKey(), [days]);

  const ringBackground = hasError
    ? "conic-gradient(from -86deg,rgba(248,244,240,0.82) 0deg 360deg)"
    : `conic-gradient(from -86deg,#ff889f ${progressDegrees}deg,#f7f1ec ${progressDegrees}deg 360deg)`;
  const counterValue = hasError ? "--" : String(displayDays);

  useEffect(() => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (hasError || reduceMotion || days <= 0 || typeof window === "undefined") {
      setDisplayDays(days);
      return;
    }

    const lastAnimatedDay = window.localStorage.getItem(COUNTUP_DAY_KEY_STORAGE);

    if (lastAnimatedDay === dayKey) {
      setDisplayDays(days);
      return;
    }

    window.localStorage.setItem(COUNTUP_DAY_KEY_STORAGE, dayKey);

    const duration = getCountupDuration(days);
    const startedAt = performance.now();

    setDisplayDays(0);

    const tick = (timestamp: number) => {
      const elapsed = timestamp - startedAt;
      const progress = Math.min(1, elapsed / duration);
      const nextValue = Math.round(progress * days);

      setDisplayDays(nextValue);

      if (progress < 1) {
        animationFrameRef.current = window.requestAnimationFrame(tick);
        return;
      }

      animationFrameRef.current = null;
      setDisplayDays(days);
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [dayKey, days, hasError, reduceMotion]);

  return (
    <motion.div
      className="relative mx-auto aspect-square w-[min(80vw,328px)]"
      initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="pointer-events-none absolute -inset-5 -z-10 rounded-full bg-[radial-gradient(circle,rgba(255,196,180,0.4)_0%,rgba(28,58,118,0.02)_72%)] blur-2xl" />
      <div className="relative h-full w-full rounded-full p-[8px]" style={{ background: ringBackground }}>
        <div className="absolute inset-[8px] rounded-full border border-white/80" />
        <div className="absolute inset-[19px] rounded-full border border-[#f9d5ca]/70" />
        <div className="counter-core relative flex h-full w-full flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_26%_16%,#ffffff_0%,#fff7f0_56%,#ffe9de_100%)] text-[#384867] shadow-[0_26px_70px_-34px_rgba(10,22,54,0.92)]">
          <p className="romance-display text-[clamp(22px,5.8vw,32px)] leading-none text-[#ef6f86]">{hasError ? invalidLabel : relationshipLabel}</p>
          <p
            className="counter-number numeric-display text-[clamp(76px,17vw,100px)] font-semibold leading-none text-[#30415f]"
            suppressHydrationWarning
          >
            {counterValue}
          </p>
          <p className="romance-display text-[clamp(30px,7vw,42px)] leading-none text-[#5a76a7]">{dayUnit}</p>
        </div>
      </div>
    </motion.div>
  );
}
