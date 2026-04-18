import type { ChangeEvent, Dispatch, KeyboardEvent, SetStateAction } from "react";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pencil, Sparkles } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { zodiacKeys } from "@/features/couple/model/constants";
import { zodiacFromBirthday } from "@/features/couple/lib/utils";
import type { CoupleDictionary, CoupleProfile, ProfileImageKey } from "@/features/couple/model/types";

type EditableField = "leftName" | "rightName" | "leftBirthday" | "rightBirthday" | null;

type CoupleProfilePanelProps = {
  profile: CoupleProfile;
  dictionary: CoupleDictionary;
  today: string;
  isEditMode: boolean;
  onProfileChange: Dispatch<SetStateAction<CoupleProfile>>;
  onImageUpload: (
    event: ChangeEvent<HTMLInputElement>,
    key: ProfileImageKey,
  ) => Promise<void>;
  rangeText: string;
  permissionTitle: string;
  permissionValue: string;
  badgeTargetTitle: string;
  badgeTargetValue: number;
  status: string;
};

export function CoupleProfilePanel({
  profile,
  dictionary,
  today,
  isEditMode,
  onProfileChange,
  onImageUpload,
  rangeText,
  permissionTitle,
  permissionValue,
  badgeTargetTitle,
  badgeTargetValue,
  status,
}: CoupleProfilePanelProps) {
  const reduceMotion = useReducedMotion();
  const [activeField, setActiveField] = useState<EditableField>(null);
  const leftAvatarInputRef = useRef<HTMLInputElement>(null);
  const rightAvatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEditMode) {
      setActiveField(null);
    }
  }, [isEditMode]);

  const setProfileValue = (patch: Partial<CoupleProfile>) => {
    onProfileChange((prev) => ({ ...prev, ...patch }));
  };

  const closeInlineField = () => {
    setActiveField(null);
  };

  const handleInlineKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" || event.key === "Enter") {
      event.currentTarget.blur();
      closeInlineField();
    }
  };

  const triggerAvatarPicker = (target: "left" | "right") => {
    if (!isEditMode) {
      return;
    }

    if (target === "left") {
      leftAvatarInputRef.current?.click();
      return;
    }

    rightAvatarInputRef.current?.click();
  };

  const handleAvatarUpload = (event: ChangeEvent<HTMLInputElement>, key: ProfileImageKey) => {
    void onImageUpload(event, key);
    event.target.value = "";
  };

  const leftInitial = profile.leftName.trim().charAt(0).toUpperCase() || dictionary.labels.leftFallback;
  const rightInitial = profile.rightName.trim().charAt(0).toUpperCase() || dictionary.labels.rightFallback;
  const leftDisplayName = profile.leftName || dictionary.labels.leftFallback;
  const rightDisplayName = profile.rightName || dictionary.labels.rightFallback;
  const leftBirthdayText = profile.leftBirthday || dictionary.labels.notSet;
  const rightBirthdayText = profile.rightBirthday || dictionary.labels.notSet;
  const leftZodiac = zodiacFromBirthday(profile.leftBirthday);
  const rightZodiac = zodiacFromBirthday(profile.rightBirthday);
  const isZodiacKey = (value: string): value is (typeof zodiacKeys)[number] =>
    zodiacKeys.includes(value as (typeof zodiacKeys)[number]);
  const leftZodiacText = isZodiacKey(leftZodiac) ? dictionary.zodiac[leftZodiac] : dictionary.labels.notSet;
  const rightZodiacText = isZodiacKey(rightZodiac) ? dictionary.zodiac[rightZodiac] : dictionary.labels.notSet;

  const panelVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.36,
        ease: [0.16, 1, 0.3, 1],
        staggerChildren: 0.08,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
    },
  } as const;

  return (
    <motion.section
      className="mt-auto rounded-[34px] border border-white/80 bg-[linear-gradient(180deg,#fffefb_0%,#fff7f2_58%,#fffefc_100%)] px-5 pb-7 pt-14 text-[#2f394e] shadow-[0_-26px_52px_-34px_rgba(9,21,57,0.85)] backdrop-blur-xl sm:px-6"
      variants={panelVariants}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
    >
      <motion.div className="-mt-24 grid grid-cols-[1fr_auto_1fr] items-end gap-2" variants={itemVariants}>
        <motion.div className="text-center" variants={itemVariants}>
          <button
            type="button"
            onClick={() => triggerAvatarPicker("left")}
            className={`relative mx-auto block rounded-full ${isEditMode ? "cursor-pointer" : "cursor-default"}`}
            aria-label={dictionary.settings.leftAvatar}
          >
            <Avatar className={`mx-auto size-24 border-[3px] border-white shadow-[0_16px_34px_-20px_rgba(21,33,74,0.8)] ${isEditMode ? "ring-2 ring-[#f08aa0] ring-offset-2 ring-offset-[#fff8f3]" : ""}`}>
              <AvatarImage src={profile.leftAvatar} alt={leftDisplayName} />
              <AvatarFallback>{leftInitial}</AvatarFallback>
            </Avatar>
            {isEditMode && (
              <span className="absolute -bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#ef6f8a] text-white shadow-md">
                <Pencil className="size-3.5" />
              </span>
            )}
          </button>
          <Input
            ref={leftAvatarInputRef}
            id="leftAvatarInline"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => handleAvatarUpload(event, "leftAvatar")}
          />

          {isEditMode && activeField === "leftName" ? (
            <Input
              autoFocus
              value={profile.leftName}
              onChange={(event) => setProfileValue({ leftName: event.target.value })}
              onBlur={closeInlineField}
              onKeyDown={handleInlineKeyDown}
              className="mx-auto mt-3 h-11 w-full max-w-[172px] rounded-2xl border-[#f4d7cf] bg-white px-3 text-center text-base font-semibold"
            />
          ) : (
            <button
              type="button"
              onClick={() => isEditMode && setActiveField("leftName")}
              className={`romance-display mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl px-2 text-[clamp(24px,6vw,32px)] font-semibold tracking-tight text-[#2d3651] ${isEditMode ? "cursor-text" : "cursor-default"}`}
              aria-label={dictionary.settings.leftName}
            >
              <span>{leftDisplayName}</span>
              {isEditMode && <Pencil className="size-4 text-[#ef6f8a]" />}
            </button>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#7c5e57]">
            {isEditMode && activeField === "leftBirthday" ? (
              <Input
                autoFocus
                type="date"
                max={today}
                value={profile.leftBirthday}
                onChange={(event) => setProfileValue({ leftBirthday: event.target.value, leftZodiac: "" })}
                onBlur={closeInlineField}
                onKeyDown={handleInlineKeyDown}
                className="h-9 w-[156px] rounded-full border-[#f2dad3] bg-white px-3 text-xs"
              />
            ) : (
              <button
                type="button"
                onClick={() => isEditMode && setActiveField("leftBirthday")}
                className={`h-9 rounded-full border px-3 text-xs font-medium ${isEditMode ? "border-[#f0d2ca] bg-white text-[#7d5d5a]" : "border-[#f4e5de] bg-[#fff3ed] text-[#765c59]"}`}
                aria-label={dictionary.settings.leftBirthday}
              >
                {leftBirthdayText}
              </button>
            )}
            <span className="inline-flex h-9 items-center rounded-full border border-[#f4e5de] bg-[#fff8f4] px-3 text-xs font-medium text-[#765c59]">
              {leftZodiacText}
            </span>
          </div>
        </motion.div>

        <motion.div className="pb-4 text-center" variants={itemVariants}>
          <motion.div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_25%,#ffb6ab_0%,#ff5c79_45%,#da1f43_100%)] text-[34px] text-white shadow-[0_16px_30px_-18px_rgba(204,38,63,0.95)]"
            animate={
              reduceMotion
                ? undefined
                : {
                    scale: [1, 1.08, 1],
                  }
            }
            transition={{ duration: 2.4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
          >
            ❤
          </motion.div>
        </motion.div>

        <motion.div className="text-center" variants={itemVariants}>
          <button
            type="button"
            onClick={() => triggerAvatarPicker("right")}
            className={`relative mx-auto block rounded-full ${isEditMode ? "cursor-pointer" : "cursor-default"}`}
            aria-label={dictionary.settings.rightAvatar}
          >
            <Avatar className={`mx-auto size-24 border-[3px] border-white shadow-[0_16px_34px_-20px_rgba(21,33,74,0.8)] ${isEditMode ? "ring-2 ring-[#f08aa0] ring-offset-2 ring-offset-[#fff8f3]" : ""}`}>
              <AvatarImage src={profile.rightAvatar} alt={rightDisplayName} />
              <AvatarFallback>{rightInitial}</AvatarFallback>
            </Avatar>
            {isEditMode && (
              <span className="absolute -bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#ef6f8a] text-white shadow-md">
                <Pencil className="size-3.5" />
              </span>
            )}
          </button>
          <Input
            ref={rightAvatarInputRef}
            id="rightAvatarInline"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => handleAvatarUpload(event, "rightAvatar")}
          />

          {isEditMode && activeField === "rightName" ? (
            <Input
              autoFocus
              value={profile.rightName}
              onChange={(event) => setProfileValue({ rightName: event.target.value })}
              onBlur={closeInlineField}
              onKeyDown={handleInlineKeyDown}
              className="mx-auto mt-3 h-11 w-full max-w-[172px] rounded-2xl border-[#f4d7cf] bg-white px-3 text-center text-base font-semibold"
            />
          ) : (
            <button
              type="button"
              onClick={() => isEditMode && setActiveField("rightName")}
              className={`romance-display mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl px-2 text-[clamp(24px,6vw,32px)] font-semibold tracking-tight text-[#2d3651] ${isEditMode ? "cursor-text" : "cursor-default"}`}
              aria-label={dictionary.settings.rightName}
            >
              <span>{rightDisplayName}</span>
              {isEditMode && <Pencil className="size-4 text-[#ef6f8a]" />}
            </button>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#7c5e57]">
            {isEditMode && activeField === "rightBirthday" ? (
              <Input
                autoFocus
                type="date"
                max={today}
                value={profile.rightBirthday}
                onChange={(event) => setProfileValue({ rightBirthday: event.target.value, rightZodiac: "" })}
                onBlur={closeInlineField}
                onKeyDown={handleInlineKeyDown}
                className="h-9 w-[156px] rounded-full border-[#f2dad3] bg-white px-3 text-xs"
              />
            ) : (
              <button
                type="button"
                onClick={() => isEditMode && setActiveField("rightBirthday")}
                className={`h-9 rounded-full border px-3 text-xs font-medium ${isEditMode ? "border-[#f0d2ca] bg-white text-[#7d5d5a]" : "border-[#f4e5de] bg-[#fff3ed] text-[#765c59]"}`}
                aria-label={dictionary.settings.rightBirthday}
              >
                {rightBirthdayText}
              </button>
            )}
            <span className="inline-flex h-9 items-center rounded-full border border-[#f4e5de] bg-[#fff8f4] px-3 text-xs font-medium text-[#765c59]">
              {rightZodiacText}
            </span>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-[#f6dfd5] bg-[#fff2ea] px-4 py-2.5 text-center text-sm font-medium text-[#8d5d59] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]"
        variants={itemVariants}
      >
        <Sparkles className="size-4" />
        <span>{rangeText}</span>
      </motion.div>

      <motion.div
        className="mt-4 rounded-2xl border border-[#f3e7dd] bg-white/90 px-4 py-3 shadow-[0_12px_22px_-18px_rgba(22,35,72,0.45)]"
        variants={itemVariants}
      >
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-[#f8f4ff] px-2.5 py-2 text-center text-[#675795]">
            <span className="block leading-tight text-[#8a79b8]">{permissionTitle}</span>
            <span className="mt-1 block text-sm font-semibold">{permissionValue}</span>
          </div>
          <div className="rounded-xl bg-[#edf4ff] px-2.5 py-2 text-center text-[#3f5f96]">
            <span className="block leading-tight text-[#6f8fc5]">{badgeTargetTitle}</span>
            <span className="mt-1 block text-sm font-semibold">{badgeTargetValue}</span>
          </div>
        </div>
        <p className="mt-3 text-center text-sm font-medium text-[#7a5f8f]">{status}</p>
      </motion.div>
    </motion.section>
  );
}
