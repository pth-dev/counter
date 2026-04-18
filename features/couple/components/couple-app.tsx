"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { CoupleCounterRing } from "@/features/couple/components/blocks/couple-counter-ring";
import { CoupleProfilePanel } from "@/features/couple/components/blocks/couple-profile-panel";
import { CoupleStageShell } from "@/features/couple/components/layout/couple-stage-shell";
import { CoupleTopBar } from "@/features/couple/components/layout/couple-top-bar";
import { useCoupleState } from "@/features/couple/model";
import type { CoupleDictionary } from "@/features/couple/model";
import { getTodayInputValue } from "@/features/couple/lib/utils";
import type { Locale } from "@/lib/i18n/config";

type CoupleAppProps = {
  locale: Locale;
  dictionary: CoupleDictionary;
};

export function CoupleApp({ locale, dictionary }: CoupleAppProps) {
  const reduceMotion = useReducedMotion();

  const {
    profile,
    setProfile,
    status,
    result,
    progressDegrees,
    permissionLabel,
    onImageUpload,
  } = useCoupleState(dictionary);
  const [isEditMode, setIsEditMode] = useState(false);

  const today = getTodayInputValue();
  const rangeText = dictionary.counter.fromTo
    .replace("{start}", profile.startDate)
    .replace("{end}", today);

  const mainVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.06,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 18, scale: 0.98 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] },
    },
  } as const;

  return (
    <CoupleStageShell
      backgroundImage={profile.backgroundImage}
      backgroundAlt={dictionary.labels.coupleBackgroundAlt}
    >
      <CoupleTopBar
        locale={locale}
        dictionary={dictionary}
        profile={profile}
        today={today}
        onProfileChange={setProfile}
        onImageUpload={onImageUpload}
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode((prev) => !prev)}
      />

      <motion.main
        className="relative mt-6 flex flex-1 flex-col gap-5"
        variants={mainVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.section
          className="mx-auto w-full max-w-[360px]"
          variants={itemVariants}
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -6, 0],
                }
          }
          transition={{ duration: 4.8, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
        >
          <CoupleCounterRing
            progressDegrees={progressDegrees}
            hasError={Boolean(result.error)}
            days={result.days}
            relationshipLabel={dictionary.counter.relationshipLabel}
            invalidLabel={dictionary.counter.invalidLabel}
            dayUnit={dictionary.counter.dayUnit}
          />
        </motion.section>

        <motion.div
          variants={itemVariants}
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -3, 0],
                }
          }
          transition={{ duration: 5.4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut", delay: 0.2 }}
        >
          <CoupleProfilePanel
            profile={profile}
            dictionary={dictionary}
            today={today}
            isEditMode={isEditMode}
            onProfileChange={setProfile}
            onImageUpload={onImageUpload}
            rangeText={rangeText}
            permissionTitle={dictionary.labels.permission}
            permissionValue={permissionLabel}
            badgeTargetTitle={dictionary.labels.badgeTarget}
            badgeTargetValue={result.error ? 0 : result.days}
            status={status}
          />
        </motion.div>
      </motion.main>
    </CoupleStageShell>
  );
}