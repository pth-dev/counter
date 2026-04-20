import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-[linear-gradient(180deg,#0f275f_0%,#2f4ea4_52%,#fff8f1_100%)] px-6 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(20px,env(safe-area-inset-top))] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_16%,rgba(255,198,170,0.22)_0%,transparent_46%),radial-gradient(circle_at_80%_10%,rgba(165,219,255,0.2)_0%,transparent_42%)]" />

      <section className="relative z-10 mx-auto flex min-h-[calc(100dvh-56px)] w-full max-w-[430px] flex-col justify-center rounded-[30px] border border-white/28 bg-white/10 p-6 text-center backdrop-blur-xl">
        <p className="romance-display text-[clamp(34px,8vw,46px)] leading-none">Offline mode</p>
        <p className="mt-4 text-sm text-white/82">
          No network connection right now. The app shell is still available, and your cached data will load once connection is back.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-xl border border-white/35 bg-white/18 px-4 text-sm font-medium text-white transition-colors hover:bg-white/24"
        >
          Retry
        </Link>
      </section>
    </main>
  );
}
