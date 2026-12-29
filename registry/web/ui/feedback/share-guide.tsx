"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/lib";
import { coverMotion } from "@/components/ui/parts/transitions";

export type ShareGuideProps = {
  open: boolean;
  /** 点任意位置、按 Esc 时传 false */
  onOpenChange: (open: boolean) => void;
  title?: string;
  /** 写清点开菜单以后选哪一项，照那个聊天软件里的叫法写 */
  description?: string;
};

/**
 * 分享引导 ShareGuide：在聊天软件里打开的 H5 不能直接调起分享，用一层遮罩指向右上角的菜单。
 * 用户点了“分享”以后出现，或者从应用里点“转发”进来时一打开就出现
 */
export function ShareGuide({
  open,
  onOpenChange,
  title = "点右上角的菜单",
  description = "选择“发送给朋友”或“分享到朋友圈”",
}: ShareGuideProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Popup
          onClick={() => onOpenChange(false)}
          className={cx(
            // 遮罩叠三层，底下的页面几乎看不见，字才读得清
            "fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ui-bg-overlay bg-[linear-gradient(var(--color-ui-bg-overlay),var(--color-ui-bg-overlay)),linear-gradient(var(--color-ui-bg-overlay),var(--color-ui-bg-overlay))] px-6 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] outline-none forced-colors:bg-[Canvas]",
            coverMotion,
          )}
        >
          <svg
            aria-hidden
            width={72}
            height={96}
            viewBox="0 0 72 96"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 self-end text-ui-text-on-media forced-colors:text-[CanvasText]"
          >
            <path d="M8 92c0-40 20-68 54-84m-18-4l20 2-8 20" />
          </svg>
          <div className="flex flex-col gap-2 pt-4 pb-6 text-center text-ui-brand-on-solid">
            <Dialog.Title className="text-ui-3xl leading-ui-snug font-bold">{title}</Dialog.Title>
            <Dialog.Description className="text-ui-lg">{description}</Dialog.Description>
          </div>
          {/* 不用自己关：点哪里都会关 */}
          <Button variant="inverse" className="mt-auto self-center">
            知道了
          </Button>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
