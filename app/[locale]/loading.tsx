export default function LocaleLoading() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[linear-gradient(160deg,#203b84_0%,#2f4ea4_45%,#f1f4ff_100%)] px-6 text-white">
      <div className="absolute -left-20 top-24 h-52 w-52 rounded-full bg-pink-300/30 blur-3xl" />
      <div className="absolute -right-16 bottom-20 h-56 w-56 rounded-full bg-cyan-200/35 blur-3xl" />

      <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-white/35 bg-white/15 shadow-[0_24px_50px_-24px_rgba(6,16,48,0.95)] backdrop-blur-md">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-white/35 border-t-white" />
      </div>
    </div>
  );
}
