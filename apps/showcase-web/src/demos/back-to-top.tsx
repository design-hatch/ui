import { BackToTop } from "@/components/ui/back-to-top";

export function BackToTopDemo() {
  return (
    <div className="flex h-[320vh] flex-col justify-between rounded-ui-2xl border border-dashed border-ui-border-default p-5 text-ui-lg text-ui-text-secondary">
      <p>往下滚过两屏，右下角会出现“回到顶部”。</p>
      <p>已经滚过两屏了，看右下角。</p>
      <BackToTop />
    </div>
  );
}
