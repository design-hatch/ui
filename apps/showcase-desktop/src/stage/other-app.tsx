import { AppWindow } from "lucide-react";
import { usePlatform } from "@ui/desktop/platform";
import { TitleBar } from "@ui/desktop/title-bar";
import { WindowFrame } from "@ui/desktop/window-frame";

/** “其他应用”的窗口，垫在小窗口后面的示意，点不动。位置和大小写在 className 里 */
export function OtherApp({ className }: { className: string }) {
  const mac = usePlatform() === "mac";
  return (
    <div inert className={className}>
      <WindowFrame
        active={false}
        titleBar={
          <TitleBar
            title="其他应用"
            leading={!mac && <AppWindow size={16} className="text-ui-text-disabled" />}
          />
        }
      >
        <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-ui-md bg-ui-bg-sunken" />
            <div className="flex flex-col gap-2">
              <div className="h-4 w-35 rounded-ui-sm bg-ui-bg-sunken" />
              <div className="h-2 w-22 rounded-ui-sm bg-ui-bg-sunken" />
            </div>
          </div>
          <div className="h-20 rounded-ui-md bg-ui-bg-sunken" />
        </div>
      </WindowFrame>
    </div>
  );
}
