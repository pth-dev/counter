"use client";

import { useEffect } from "react";

type LocaleHtmlSyncProps = {
  locale: string;
};

export function LocaleHtmlSync({ locale }: LocaleHtmlSyncProps) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
