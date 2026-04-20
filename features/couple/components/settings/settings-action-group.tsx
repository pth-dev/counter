import { Button } from "@/components/ui/button";

type SettingsActionGroupProps = {
  enableLabel: string;
  sendTestLabel: string;
  disableLabel: string;
  reloadLabel: string;
  resetLabel: string;
  onEnableNotifications: () => Promise<void>;
  onSendTestNotification: () => Promise<void>;
  onDisableNotifications: () => Promise<void>;
  onReloadApp: () => void;
  onReset: () => void;
};

export function SettingsActionGroup({
  enableLabel,
  sendTestLabel,
  disableLabel,
  reloadLabel,
  resetLabel,
  onEnableNotifications,
  onSendTestNotification,
  onDisableNotifications,
  onReloadApp,
  onReset,
}: SettingsActionGroupProps) {
  return (
    <div className="space-y-2">
      <Button
        type="button"
        className="h-11 w-full bg-[#d9ebff] text-[#1f3b6a] hover:bg-[#c9e1ff]"
        onClick={() => void onEnableNotifications()}
      >
        {enableLabel}
      </Button>
      <Button
        type="button"
        className="h-11 w-full bg-[#f4ddff] text-[#4f2b69] hover:bg-[#eecbff]"
        onClick={() => void onSendTestNotification()}
      >
        {sendTestLabel}
      </Button>
      <Button
        type="button"
        className="h-11 w-full bg-[#ffe3e8] text-[#6f2d3a] hover:bg-[#ffd3dc]"
        onClick={() => void onDisableNotifications()}
      >
        {disableLabel}
      </Button>
      <Button
        type="button"
        className="h-11 w-full bg-[#fef4d8] text-[#654f1f] hover:bg-[#fbe8bc]"
        onClick={onReloadApp}
      >
        {reloadLabel}
      </Button>
      <Button type="button" variant="ghost" className="h-11 w-full text-white/90 hover:bg-white/20" onClick={onReset}>
        {resetLabel}
      </Button>
    </div>
  );
}
