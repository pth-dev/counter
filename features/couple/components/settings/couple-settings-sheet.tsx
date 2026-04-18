"use client";

import type { ChangeEvent, Dispatch, SetStateAction } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LocaleSwitcher } from "@/features/couple/components/settings/locale-switcher";
import type { CoupleDictionary, CoupleProfile, ProfileImageKey } from "@/features/couple/model/types";
import type { Locale } from "@/lib/i18n/config";

type CoupleSettingsSheetProps = {
  locale: Locale;
  dictionary: CoupleDictionary;
  trigger: React.ReactElement;
  profile: CoupleProfile;
  today: string;
  onProfileChange: Dispatch<SetStateAction<CoupleProfile>>;
  onImageUpload: (
    event: ChangeEvent<HTMLInputElement>,
    key: ProfileImageKey,
  ) => Promise<void>;
};

export function CoupleSettingsSheet({
  locale,
  dictionary,
  trigger,
  profile,
  today,
  onProfileChange,
  onImageUpload,
}: CoupleSettingsSheetProps) {
  return (
    <Sheet>
      <SheetTrigger render={trigger} />
      <SheetContent
        side="right"
        closeLabel={dictionary.settings.close}
        className="w-[92vw] max-w-sm overflow-y-auto border-l border-white/15 bg-[linear-gradient(180deg,#1a2f64_0%,#35569b_48%,#f8ebe3_126%)] text-white"
      >
        <SheetHeader className="px-5 pb-2 pt-6">
          <SheetTitle className="romance-display text-[34px] leading-none text-white">{dictionary.settings.title}</SheetTitle>
          <SheetDescription className="mt-2 text-white/75">{dictionary.settings.description}</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-5 pb-8 pt-1">
          <div className="space-y-2 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
            <Label className="text-white/85">{dictionary.settings.language}</Label>
            <LocaleSwitcher locale={locale} languageNames={dictionary.languageNames} />
          </div>

          <div className="space-y-2 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
            <Label htmlFor="startDate" className="text-white/85">
              {dictionary.settings.startDate}
            </Label>
            <Input
              id="startDate"
              type="date"
              value={profile.startDate}
              max={today}
              className="h-11 rounded-xl border-white/35 bg-white/90 text-[#243a68] focus-visible:border-[#8ab4ff]"
              onChange={(event) =>
                onProfileChange({
                  ...profile,
                  startDate: event.target.value,
                })
              }
            />
          </div>

          <Separator className="bg-white/20" />

          <div className="space-y-2 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
            <Label htmlFor="backgroundImage" className="text-white/85">
              {dictionary.settings.backgroundImage}
            </Label>
            <Input
              id="backgroundImage"
              type="file"
              accept="image/*"
              className="h-11 rounded-xl border-white/35 bg-white/90 text-[#243a68] file:text-[#334d80]"
              onChange={(event) => void onImageUpload(event, "backgroundImage")}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}