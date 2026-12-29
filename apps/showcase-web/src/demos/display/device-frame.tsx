import { DeviceFrame } from "@/components/ui/device-frame";
import { BrowserPreview, Mockup, PhonePreview } from "../../samples/app-preview";

export function DeviceFrameDemo() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <Mockup label="浏览器里的示意界面" className="min-w-0 flex-1 max-ui-tablet:hidden">
        <DeviceFrame className="h-136">
          <BrowserPreview />
        </DeviceFrame>
      </Mockup>
      <Mockup label="手机里的示意界面">
        <DeviceFrame type="phone">
          <PhonePreview />
        </DeviceFrame>
      </Mockup>
    </div>
  );
}
