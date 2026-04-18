import { Button } from "@/components/ui/button";

type SettingsActionGroupProps = {
  enableLabel: string;
  sendTestLabel: string;
  resetLabel: string;
  onEnableNotifications: () => Promise<void>;
  onSendTestNotification: () => Promise<void>;
  onReset: () => void;
};

export function SettingsActionGroup({
  enableLabel,
  sendTestLabel,
  resetLabel,
  onEnableNotifications,
  onSendTestNotification,
  onReset,
}: SettingsActionGroupProps) {
  return (
    <div className="space-y-2">
      <Button type="button" className="w-full" onClick={() => void onEnableNotifications()}>
        {enableLabel}
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={() => void onSendTestNotification()}>
        {sendTestLabel}
      </Button>
      <Button type="button" variant="ghost" className="w-full" onClick={onReset}>
        {resetLabel}
      </Button>
    </div>
  );
}
