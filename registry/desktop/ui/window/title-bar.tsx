"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { cx, dragArea, noDrag } from "@/components/ui/lib";
import { useDragRegion } from "@/components/ui/parts/window-state";
import { usePlatform, usePopupContainer } from "@/components/ui/platform";
import type { Shortcut } from "@/components/ui/shortcut";
import { useShortcut } from "@/components/ui/use-shortcut";
import { WindowControls } from "@/components/ui/window-controls";

export type TitleBarProps = {
  /** 放不下时截断。窗口里已经写着标题的可以不传 */
  title?: string;
  /** 应用图标，16 的 BrandLogo。只在 Windows 上出现 */
  icon?: ReactNode;
  /** 和标题同一行的菜单栏。只在 Windows 上出现，macOS 的菜单在屏幕顶部 */
  menu?: ReactNode;
  /** 前进后退，用 BackForward */
  nav?: ReactNode;
  /** 搜索框，on="page"。宽度在这里定 */
  search?: ReactNode;
  /** 右边的按钮，例如通知、设置。IconButton 都传 dim，窗口失去焦点时跟着变浅 */
  end?: ReactNode;
  className?: string;
};

/**
 * 标题栏 TitleBar：空白处能拖动窗口，双击缩放。放进 WindowFrame 的 titleBar。
 * 只有标题时高 40，带前进后退或搜索时高 48。macOS 有侧边栏的窗口不用它
 */
export function TitleBar({ title, icon, menu, nav, search, end, className }: TitleBarProps) {
  const mac = usePlatform() === "mac";
  const tools = !!nav || !!search;
  /** 正中间放什么：macOS 只有标题时放标题，有搜索框时放搜索框 */
  const centered = mac && !tools ? !!title : !!search;

  const name = title && (
    <span
      className={cx(
        "truncate text-ui-sm font-semibold text-ui-text-primary in-data-window-inactive:text-ui-text-disabled",
        // 和菜单、前进后退同一行时，先让它截短
        mac && !tools ? "min-w-0" : "w-0 flex-1",
      )}
    >
      {title}
    </span>
  );
  return (
    <header
      {...useDragRegion()}
      className={cx(
        "flex shrink-0 items-center select-none",
        tools ? "min-h-12" : "min-h-10",
        mac ? (tools ? "gap-4 pr-3 pl-4" : "gap-4 px-4") : tools ? "gap-4 pl-3" : "gap-2 pl-3",
        dragArea,
        className,
      )}
    >
      {mac && !tools ? (
        <>
          <div className="flex min-w-fit flex-1">
            <WindowControls />
          </div>
          {name}
        </>
      ) : (
        <>
          {mac && <WindowControls />}
          {/* 最窄是菜单和前进后退的宽，窗口窄时搜索框先收 */}
          <div className="flex min-w-min flex-1 items-center gap-2">
            {!mac && icon}
            {!mac && menu && <div className={cx("flex shrink-0", noDrag)}>{menu}</div>}
            {nav && <div className={cx("flex shrink-0", noDrag)}>{nav}</div>}
            {name}
          </div>
          {search && (
            <div className={cx("min-w-0", mac ? "w-70" : "w-60 @max-[750px]/window:w-50", noDrag)}>
              {search}
            </div>
          )}
        </>
      )}
      <div
        className={cx(
          "flex min-w-fit items-center justify-end self-stretch",
          // 两边一样宽，中间的才在正中。按钮不能被长标题挤掉，所以最窄是它自己的宽
          centered && "flex-1",
          !mac && "gap-2",
        )}
      >
        {end && <div className={cx("flex items-center", !mac && "gap-2", noDrag)}>{end}</div>}
        {!mac && <WindowControls className="self-stretch" />}
      </div>
    </header>
  );
}

const BACK: Shortcut = { mac: "mod+[", windows: "alt+left" };
const FORWARD: Shortcut = { mac: "mod+]", windows: "alt+right" };

export type BackForwardProps = {
  /** 不能再退时不传，按钮变灰 */
  onBack?: () => void;
  onForward?: () => void;
};

/** 后退和前进，放在 TitleBar 或 Sidebar 的 nav 里。快捷键和鼠标侧键也接好了 */
export function BackForward({ onBack, onForward }: BackForwardProps) {
  // 退到头时也接住，不然浏览器会拿去换页
  useShortcut(BACK, () => onBack?.());
  useShortcut(FORWARD, () => onForward?.());
  useSideButtons(onBack, onForward);
  return (
    <div className="flex">
      <IconButton
        icon={ChevronLeft}
        label="后退"
        shortcut={BACK}
        dim
        disabled={!onBack}
        // 退到头时焦点还在这个按钮上，不能丢
        focusableWhenDisabled
        onClick={() => onBack?.()}
      />
      <IconButton
        icon={ChevronRight}
        label="前进"
        shortcut={FORWARD}
        dim
        disabled={!onForward}
        focusableWhenDisabled
        onClick={() => onForward?.()}
      />
    </div>
  );
}

/** 鼠标侧面的两个键 */
function useSideButtons(onBack?: () => void, onForward?: () => void) {
  const container = usePopupContainer();
  const latest = useRef([onBack, onForward]);
  useEffect(() => {
    latest.current = [onBack, onForward];
  });
  useEffect(() => {
    const onMouseUp = (event: MouseEvent) => {
      if (event.button !== 3 && event.button !== 4) return;
      // 网页自己也会用侧键后退，一直拦着：不然会退两次，开着对话框时也会换页
      event.preventDefault();
      const box = container?.current ?? document.body;
      if (box.contains(event.target as Node) && !box.querySelector("[data-modal][data-open]"))
        latest.current[event.button - 3]?.();
    };
    window.addEventListener("mouseup", onMouseUp);
    return () => window.removeEventListener("mouseup", onMouseUp);
  }, [container]);
}
