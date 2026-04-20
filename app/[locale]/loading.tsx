export default function LocaleLoading() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[linear-gradient(180deg,#0c204f_0%,#2f4ea4_52%,#fff8f1_100%)] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_16%,rgba(255,198,170,0.22)_0%,transparent_46%),radial-gradient(circle_at_78%_10%,rgba(165,219,255,0.2)_0%,transparent_42%)]" />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(14px,env(safe-area-inset-top))]">
        <div className="ml-auto h-[54px] w-[108px] rounded-[22px] border border-white/25 bg-white/12" />

        <div className="mx-auto mt-6 aspect-square w-[min(80vw,328px)] rounded-full border border-white/25 bg-white/14" />

        <div className="mt-auto rounded-[34px] border border-white/65 bg-white/78 px-5 pb-7 pt-14 shadow-[0_-24px_48px_-34px_rgba(9,21,57,0.75)]">
          <div className="-mt-24 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div className="space-y-3 text-center">
              <div className="mx-auto h-24 w-24 rounded-full bg-[#f8d9d1]" />
              <div className="mx-auto h-11 w-36 rounded-2xl bg-[#f2ddd8]" />
              <div className="mx-auto h-10 w-40 rounded-full bg-[#f4e6df]" />
            </div>
            <div className="pb-4">
              <div className="h-14 w-14 rounded-full bg-[#f3a4ad]" />
            </div>
            <div className="space-y-3 text-center">
              <div className="mx-auto h-24 w-24 rounded-full bg-[#f8d9d1]" />
              <div className="mx-auto h-11 w-36 rounded-2xl bg-[#f2ddd8]" />
              <div className="mx-auto h-10 w-40 rounded-full bg-[#f4e6df]" />
            </div>
          </div>

          <div className="mt-5 h-10 rounded-2xl bg-[#f8e9e0]" />
          <div className="mt-4 h-28 rounded-2xl bg-[#f6ece6]" />
        </div>
      </div>
    </div>
  );
}
