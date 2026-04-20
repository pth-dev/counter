import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import { motion } from "framer-motion";
import { Pencil, Settings2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CoupleSettingsSheet } from "@/features/couple/components/settings/couple-settings-sheet";
import type { UseCoupleNativeApisResult } from "@/features/couple/model";
import type { CoupleDictionary, CoupleProfile, ProfileImageKey } from "@/features/couple/model/types";
import type { Locale } from "@/lib/i18n/config";

type CoupleTopBarProps = {
  locale: Locale;
  dictionary: CoupleDictionary;
  profile: CoupleProfile;
  today: string;
  onProfileChange: Dispatch<SetStateAction<CoupleProfile>>;
  onImageUpload: (
    event: ChangeEvent<HTMLInputElement>,
    key: ProfileImageKey,
  ) => Promise<void>;
  canInstall: boolean;
  showIosInstallHint: boolean;
  onInstallApp: () => Promise<void>;
  onReloadApp: () => void;
  nativeApi: UseCoupleNativeApisResult;
  onEnableNotifications: () => Promise<void>;
  onDisableNotifications: () => Promise<void>;
  onSendTestNotification: () => Promise<void>;
  onResetProfile: () => void;
  isEditMode: boolean;
  onToggleEditMode: () => void;
};

export function CoupleTopBar({
  locale,
  dictionary,
  profile,
  today,
  onProfileChange,
  onImageUpload,
  canInstall,
  showIosInstallHint,
  onInstallApp,
  onReloadApp,
  nativeApi,
  onEnableNotifications,
  onDisableNotifications,
  onSendTestNotification,
  onResetProfile,
  isEditMode,
  onToggleEditMode,
}: CoupleTopBarProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-end"
    >
      <div className="inline-flex items-center gap-1.5 rounded-[22px] border border-white/30 bg-[#091738]/35 p-1.5 text-white shadow-[0_20px_42px_-28px_rgba(3,12,37,0.95)] backdrop-blur-xl">
        <motion.div
          whileHover={{ y: -1.5, scale: 1.04 }}
          whileTap={{ scale: 0.88 }}
        >
          <Button
            type="button"
            variant="ghost"
            aria-label={dictionary.header.editAria}
            onClick={onToggleEditMode}
            className={`h-11 w-11 rounded-2xl border p-0 ${
              isEditMode
                ? "border-[#ffd9ce] bg-[#fff5ef] text-[#4d3a49] hover:bg-[#fff5ef]"
                : "border-white/30 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Pencil className="size-[18px]" />
            <span className="sr-only">{dictionary.header.editButton}</span>
          </Button>
        </motion.div>

        <CoupleSettingsSheet
          locale={locale}
          dictionary={dictionary}
          trigger={
            <Button
              type="button"
              variant="ghost"
              aria-label={dictionary.header.settingsAria}
              className="h-11 w-11 rounded-2xl border border-white/30 bg-white/10 p-0 text-white transition-transform duration-200 hover:-translate-y-[1px] hover:bg-white/20 active:scale-95"
            >
              <span className="inline-flex">
                <Settings2 className="size-[18px]" />
              </span>
              <span className="sr-only">{dictionary.header.settingButton}</span>
            </Button>
          }
          profile={profile}
          today={today}
          onProfileChange={onProfileChange}
          onImageUpload={onImageUpload}
          canInstall={canInstall}
          showIosInstallHint={showIosInstallHint}
          onInstallApp={onInstallApp}
          onReloadApp={onReloadApp}
          nativeApi={nativeApi}
          onEnableNotifications={onEnableNotifications}
          onDisableNotifications={onDisableNotifications}
          onSendTestNotification={onSendTestNotification}
          onResetProfile={onResetProfile}
        />
      </div>
    </motion.header>
  );
}
