import Image from "next/image";
import type { ReactNode } from "react";

type CoupleStageShellProps = {
  backgroundImage: string;
  backgroundAlt: string;
  children: ReactNode;
};

export function CoupleStageShell({ backgroundImage, backgroundAlt, children }: CoupleStageShellProps) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#0c204f] text-white">
      <div className="absolute inset-0">
        <Image
          src={backgroundImage}
          alt={backgroundAlt}
          fill
          priority
          className="couple-bg animate-fade-in object-cover"
        />
        <div className="ambient-shimmer absolute inset-0 bg-[linear-gradient(180deg,rgba(5,14,39,0.78)_0%,rgba(16,42,94,0.66)_32%,rgba(50,88,151,0.52)_56%,rgba(243,226,214,0.85)_84%,rgba(255,248,241,0.97)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(255,198,170,0.3)_0%,transparent_45%),radial-gradient(circle_at_78%_12%,rgba(165,219,255,0.25)_0%,transparent_42%)]" />
      </div>

      <div className="pointer-events-none absolute -top-14 left-[12%] h-36 w-36 rounded-full bg-[#ffb6a7]/30 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -right-20 top-[28%] h-56 w-56 rounded-full bg-[#9ed8ff]/25 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute bottom-16 left-1/2 h-40 w-[22rem] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.14)_0%,transparent_38%)] mix-blend-screen" />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(14px,env(safe-area-inset-top))] sm:px-5">
        {children}
      </div>
    </div>
  );
}
