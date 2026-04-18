import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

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

  const ringBackground = hasError
    ? "conic-gradient(from -86deg,rgba(248,244,240,0.82) 0deg 360deg)"
    : `conic-gradient(from -86deg,#ff889f ${progressDegrees}deg,#f7f1ec ${progressDegrees}deg 360deg)`;
  const counterValue = hasError ? "--" : String(days);

  return (
    <motion.div
      className="relative mx-auto aspect-square w-[min(80vw,328px)]"
      initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.94 }}
      animate={
        reduceMotion
          ? { opacity: 1, y: 0, scale: 1 }
          : {
              opacity: 1,
              y: [0, -2.4, 0],
              scale: [1, 1.012, 1],
            }
      }
      transition={
        reduceMotion
          ? { duration: 0.32, ease: [0.16, 1, 0.3, 1] }
          : { duration: 4.2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }
      }
    >
      <div className="pointer-events-none absolute -inset-5 -z-10 rounded-full bg-[radial-gradient(circle,rgba(255,196,180,0.4)_0%,rgba(28,58,118,0.02)_72%)] blur-2xl" />
      <motion.div
        className="relative h-full w-full rounded-full p-[8px]"
        style={{ background: ringBackground }}
        animate={
          reduceMotion
            ? undefined
            : {
                rotate: [0, 1.2, -1, 0],
              }
        }
        transition={{ duration: 3.6, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
      >
        <div className="absolute inset-[8px] rounded-full border border-white/80" />
        <div className="absolute inset-[19px] rounded-full border border-[#f9d5ca]/70" />
        <div className="counter-core relative flex h-full w-full flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_26%_16%,#ffffff_0%,#fff7f0_56%,#ffe9de_100%)] text-[#384867] shadow-[0_26px_70px_-34px_rgba(10,22,54,0.92)]">
          <p className="romance-display text-[clamp(22px,5.8vw,32px)] leading-none text-[#ef6f86]">{hasError ? invalidLabel : relationshipLabel}</p>
          <AnimatePresence initial={false} mode="wait">
            <motion.p
              key={counterValue}
              className="counter-number numeric-display text-[clamp(76px,17vw,100px)] font-semibold leading-none text-[#30415f]"
              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 1.04 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {counterValue}
            </motion.p>
          </AnimatePresence>
          <p className="romance-display text-[clamp(30px,7vw,42px)] leading-none text-[#5a76a7]">{dayUnit}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
