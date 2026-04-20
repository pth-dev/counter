import { Button } from "@/components/ui/button";
import type { UseCoupleNativeApisResult } from "@/features/couple/model";
import type { CoupleDictionary } from "@/features/couple/model/types";

type NativeApiActionGroupProps = {
  dictionary: CoupleDictionary;
  nativeApi: UseCoupleNativeApisResult;
};

function stateText(value: boolean, dictionary: CoupleDictionary) {
  return value ? dictionary.settings.activeState : dictionary.settings.inactiveState;
}

export function NativeApiActionGroup({ dictionary, nativeApi }: NativeApiActionGroupProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          className="h-10 bg-[#deedff] text-[#1e3f75] hover:bg-[#cfe3ff]"
          onClick={() => void nativeApi.shareProgress()}
        >
          {dictionary.settings.shareProgress}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#f4e5ff] text-[#4c2f6d] hover:bg-[#edd4ff]"
          onClick={() => void nativeApi.copyProgress()}
        >
          {dictionary.settings.copyProgress}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#ffeecb] text-[#6b4e1b] hover:bg-[#ffe3aa]"
          onClick={nativeApi.triggerHaptic}
        >
          {dictionary.settings.hapticFeedback}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          className="h-10 bg-[#dff6ff] text-[#1f4f69] hover:bg-[#caefff]"
          onClick={() => void nativeApi.enableCamera()}
        >
          {dictionary.settings.enableCamera}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#ffe4ee] text-[#6e2f45] hover:bg-[#ffd3e2]"
          onClick={nativeApi.disableCamera}
        >
          {dictionary.settings.disableCamera}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#dff6ff] text-[#1f4f69] hover:bg-[#caefff]"
          onClick={() => void nativeApi.enableMicrophone()}
        >
          {dictionary.settings.enableMicrophone}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#ffe4ee] text-[#6e2f45] hover:bg-[#ffd3e2]"
          onClick={nativeApi.disableMicrophone}
        >
          {dictionary.settings.disableMicrophone}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          className="h-10 bg-[#dff6ff] text-[#1f4f69] hover:bg-[#caefff]"
          onClick={nativeApi.requestLocation}
        >
          {dictionary.settings.requestLocation}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#ffe4ee] text-[#6e2f45] hover:bg-[#ffd3e2]"
          onClick={nativeApi.clearLocation}
        >
          {dictionary.settings.clearLocation}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#dff6ff] text-[#1f4f69] hover:bg-[#caefff]"
          onClick={() => void nativeApi.startOrientation()}
        >
          {dictionary.settings.startOrientation}
        </Button>
        <Button
          type="button"
          className="h-10 bg-[#ffe4ee] text-[#6e2f45] hover:bg-[#ffd3e2]"
          onClick={nativeApi.stopOrientation}
        >
          {dictionary.settings.stopOrientation}
        </Button>
      </div>

      <div className="space-y-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white/90">
        <p>
          <span className="text-white/70">{dictionary.settings.cameraState}: </span>
          <span>{stateText(nativeApi.cameraActive, dictionary)}</span>
        </p>
        <p>
          <span className="text-white/70">{dictionary.settings.microphoneState}: </span>
          <span>{stateText(nativeApi.microphoneActive, dictionary)}</span>
        </p>
        <p>
          <span className="text-white/70">{dictionary.settings.locationState}: </span>
          <span>{nativeApi.locationSummary}</span>
        </p>
        <p>
          <span className="text-white/70">{dictionary.settings.orientationState}: </span>
          <span>{nativeApi.orientationSummary}</span>
        </p>
      </div>
    </div>
  );
}