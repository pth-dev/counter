import type { ChangeEvent } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { zodiacKeys } from "@/features/couple/model/constants";
import { zodiacFromBirthday } from "@/features/couple/lib/utils";
import type { CoupleDictionary, ProfileImageKey } from "@/features/couple/model/types";

type ProfileFieldsSectionProps = {
  dictionary: CoupleDictionary;
  nameId: string;
  nameLabel: string;
  nameValue: string;
  onNameChange: (value: string) => void;
  birthdayId: string;
  birthdayLabel: string;
  birthdayValue: string;
  onBirthdayChange: (value: string) => void;
  zodiacLabel: string;
  avatarId: string;
  avatarLabel: string;
  avatarValue: string;
  avatarFallback: string;
  avatarKey: ProfileImageKey;
  onImageUpload: (event: ChangeEvent<HTMLInputElement>, key: ProfileImageKey) => Promise<void>;
};

export function ProfileFieldsSection({
  dictionary,
  nameId,
  nameLabel,
  nameValue,
  onNameChange,
  birthdayId,
  birthdayLabel,
  birthdayValue,
  onBirthdayChange,
  zodiacLabel,
  avatarId,
  avatarLabel,
  avatarValue,
  avatarFallback,
  avatarKey,
  onImageUpload,
}: ProfileFieldsSectionProps) {
  const computedZodiac = zodiacFromBirthday(birthdayValue);
  const isZodiacKey = (value: string): value is (typeof zodiacKeys)[number] =>
    zodiacKeys.includes(value as (typeof zodiacKeys)[number]);
  const zodiacText = isZodiacKey(computedZodiac) ? dictionary.zodiac[computedZodiac] : dictionary.labels.notSet;

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={nameId}>{nameLabel}</Label>
        <Input id={nameId} value={nameValue} onChange={(event) => onNameChange(event.target.value)} />
      </div>

      <div className="space-y-2">
        <Label htmlFor={birthdayId}>{birthdayLabel}</Label>
        <Input
          id={birthdayId}
          type="date"
          value={birthdayValue}
          onChange={(event) => onBirthdayChange(event.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>{zodiacLabel}</Label>
        <div className="rounded-lg border border-input bg-muted/25 px-3 py-2 text-sm">{zodiacText}</div>
      </div>

      <div className="space-y-2">
        <Label>{avatarLabel}</Label>
        <label htmlFor={avatarId} className="flex cursor-pointer items-center gap-3 rounded-xl border border-input bg-muted/20 px-3 py-2 hover:bg-muted/35">
          <Avatar className="size-14 border border-white/60 shadow-sm">
            <AvatarImage src={avatarValue} alt={nameValue || avatarLabel} />
            <AvatarFallback>{avatarFallback}</AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-foreground/80">{dictionary.settings.tapToChangeAvatar}</span>
        </label>
        <Input
          id={avatarId}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => void onImageUpload(event, avatarKey)}
        />
      </div>
    </>
  );
}
