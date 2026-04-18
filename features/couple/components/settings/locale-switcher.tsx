"use client";

import { useEffect, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/config";

type LocaleSwitcherProps = {
  locale: Locale;
  languageNames: Record<Locale, string>;
};

export function LocaleSwitcher({ locale, languageNames }: LocaleSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const segments = pathname.split("/").filter(Boolean);
    const restPath = segments.length > 1 ? `/${segments.slice(1).join("/")}` : "";

    (["vi", "en", "zh"] as Locale[]).forEach((value) => {
      router.prefetch(`/${value}${restPath}`);
    });
  }, [pathname, router]);

  const switchLocale = (nextLocale: Locale) => {
    const segments = pathname.split("/").filter(Boolean);

    if (segments.length === 0) {
      startTransition(() => {
        router.replace(`/${nextLocale}`);
      });
      return;
    }

    segments[0] = nextLocale;

    startTransition(() => {
      router.replace(`/${segments.join("/")}`);
    });
  };

  return (
    <div className="flex items-center gap-1 rounded-xl border border-white/25 bg-white/10 p-1.5 backdrop-blur-sm">
      {(["vi", "en", "zh"] as Locale[]).map((value) => (
        <Button
          key={value}
          type="button"
          variant="ghost"
          onClick={() => switchLocale(value)}
          disabled={isPending}
          className={
            locale === value
              ? "h-9 min-w-[74px] rounded-lg bg-white px-3 text-[#2e4a82] hover:bg-white"
              : "h-9 min-w-[74px] rounded-lg px-3 text-white/90 hover:bg-white/20 hover:text-white"
          }
        >
          {languageNames[value]}
        </Button>
      ))}
    </div>
  );
}