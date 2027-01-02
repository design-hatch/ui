import { useEffect, useRef, useState } from "react";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { Button } from "@ui/desktop/button";
import { cx, noDrag } from "@ui/desktop/lib";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { BrandLogo } from "../components/brand-logo";

/**
 * 启动画面：1 秒内能打开的就不显示。没有标题栏，也不能拖动。
 * 读了很久还没好，换成能重试的提示
 */
export function Splash({
  name,
  doing = "正在读取资料…",
  slowAfter = 10_000,
  onRetry,
}: {
  /** 应用的名称 */
  name: string;
  /** 正在做什么。分几步的，做到哪一步就换成哪一句 */
  doing?: string;
  /** 等多久还没好就给“重试”，单位毫秒 */
  slowAfter?: number;
  /** 重新读一次 */
  onRetry: () => void;
}) {
  const [slow, setSlow] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  // “重试”点完就没了，焦点留在这一块
  const keep = useFocusKeep(progress, () => progress.current);
  useEffect(() => {
    if (slow) return;
    const timer = setTimeout(() => setSlow(true), slowAfter);
    return () => clearTimeout(timer);
  }, [slow, slowAfter]);

  return (
    <main
      className={cx("ground-ui-surface absolute inset-0 flex flex-col items-center p-8", noDrag)}
    >
      {/* 白底垫在窗口的描边下面，直接写在上一层会盖住它 */}
      <div aria-hidden className="absolute inset-0 -z-1 bg-ui-bg-surface" />
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
        <BrandLogo size={72} />
        <h1 className="text-ui-2xl leading-ui-tight font-ui-bold">{name}</h1>
      </div>
      <div
        ref={progress}
        {...keep}
        tabIndex={-1}
        aria-live="polite"
        className="w-full outline-none"
      >
        {slow ? (
          <div className="flex items-center gap-4">
            <p className="min-w-0 flex-1 text-ui-sm text-ui-text-secondary">
              资料还没有读完，比平时久
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                setSlow(false);
                onRetry();
              }}
            >
              重试
            </Button>
          </div>
        ) : (
          <ProgressBar
            label={doing}
            value={null}
            classNames={{ label: "font-ui-regular text-ui-text-secondary" }}
          />
        )}
      </div>
    </main>
  );
}
