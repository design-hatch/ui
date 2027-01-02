"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, dragArea, mergeClasses, noDrag } from "../common/lib.ts";
import { useDragRegion, usePlatform, usePopupContainer } from "../common/platform.tsx";
import type { Shortcut } from "../common/shortcut.ts";
import { useShortcut } from "../common/use-shortcut.ts";
import { TitleBarMenu, TitleBarSearch, useTitleBarRoom } from "../parts/title-bar-room.ts";
import { WindowControls } from "./window-controls.tsx";

export type TitleBarProps = {
  /** 放不下时截断。窗口里已经写着标题的可以不传 */
  title?: ReactNode;
  /**
   * 左边，标题前面：前进后退用 BackForward，Windows 上还有应用图标和菜单栏。
   * macOS 的圆钮已经留好位置，应用图标和菜单栏不放进来。Windows 上放不下时，MenuBar 收成一个按钮
   */
  leading?: ReactNode;
  /** 正中间，例如搜索框。宽度写在它自己身上，窗口窄了它先收窄。Windows 上再放不下时，SearchField 收成一个图标 */
  children?: ReactNode;
  /** 右边的按钮，例如通知、设置。窗口失去焦点时 IconButton 自己变浅 */
  trailing?: ReactNode;
  /** md 高 40，只有标题时用；lg 高 48，左边有前进后退这类工具时用。中间放了东西默认就是 lg */
  size?: "md" | "lg";
  className?: string;
  classNames?: { title?: string };
};

/**
 * 标题栏 TitleBar：空白处能拖动窗口，双击缩放。放进 WindowFrame 的 titleBar。
 * macOS 上 md 的标题在正中，lg 的在左边。macOS 有侧边栏的窗口不用它。
 * Windows 上按里面的东西实际多宽，一级一级地收：标题截短，搜索框收窄、收成图标，菜单收成按钮，
 * 窗口按钮一直都在
 */
export function TitleBar({
  title,
  leading,
  children,
  trailing,
  size = children ? "lg" : "md",
  className,
  classNames,
}: TitleBarProps) {
  const mac = usePlatform() === "mac";
  const tall = size === "lg";
  /** macOS 只有标题时，标题放正中间 */
  const titleCentered = mac && !tall && !children;
  const centered = titleCentered ? !!title : !!children;
  const { fit, foldable, iconic, refs, menuSlot, searchSlot } = useTitleBarRoom(!mac, !!title);

  const name = title && (
    <span
      className={mergeClasses(
        "truncate text-ui-sm font-ui-semibold text-ui-text-primary in-data-window-inactive:text-ui-text-disabled",
        // 和菜单、前进后退同一行时，先让它截短
        titleCentered ? "min-w-0" : "w-0 flex-1",
        fit.untitled ? "hidden" : foldable && "min-w-9",
        classNames?.title,
      )}
    >
      {title}
    </span>
  );
  const tools = leading && (
    <div ref={refs.leading} className={cx("flex shrink-0 items-center gap-2", noDrag)}>
      <TitleBarMenu value={menuSlot}>{leading}</TitleBarMenu>
    </div>
  );
  return (
    <header
      {...useDragRegion()}
      ref={refs.bar}
      data-title-bar=""
      className={mergeClasses(
        "flex shrink-0 items-center select-none",
        tall ? "min-h-12" : "min-h-10",
        mac ? (tall ? "gap-4 pr-3 pl-4" : "gap-4 px-4") : tall ? "gap-4 pl-3" : "gap-2 pl-3",
        dragArea,
        className,
      )}
    >
      {titleCentered ? (
        <>
          <div className="flex min-w-fit flex-1 items-center gap-4">
            <WindowControls />
            {tools}
          </div>
          {name}
        </>
      ) : (
        <>
          {mac && <WindowControls />}
          {/* 最窄是菜单和前进后退的宽，窗口窄时中间的先收。都收了还不够才裁它 */}
          <div
            className={cx(
              "flex items-center gap-2",
              fit.cut ? "min-w-0 flex-[1_9999_auto] overflow-x-clip" : "min-w-min flex-1",
            )}
          >
            {tools}
            {name}
          </div>
          {children && (
            <div
              ref={refs.center}
              className={cx(
                "flex",
                // 收成图标以后和右边的按钮排在一起，隔 8
                iconic ? cx("shrink-0", tall && "-mr-2") : "min-w-0 *:min-w-0",
                fit.cut && !fit.search && "w-0 overflow-x-clip",
                noDrag,
              )}
            >
              <TitleBarSearch value={searchSlot}>{children}</TitleBarSearch>
            </div>
          )}
        </>
      )}
      <div
        ref={refs.right}
        className={cx(
          "flex items-center justify-end self-stretch",
          fit.cut && !fit.bare ? "min-w-0" : "min-w-fit",
          // 两边一样宽，中间的才在正中。按钮不能被长标题挤掉，所以最窄是它自己的宽
          centered && !fit.search && !fit.cut && "flex-1",
          !mac && "gap-2",
        )}
      >
        {trailing && (
          <div
            className={cx(
              noDrag,
              fit.bare ? "invisible absolute" : fit.cut && "min-w-0 overflow-x-clip",
            )}
          >
            <div ref={refs.trailing} className={cx("flex w-max items-center", !mac && "gap-2")}>
              {trailing}
            </div>
          </div>
        )}
        {!mac && <WindowControls className="self-stretch" />}
      </div>
      {/* 看一个图标按钮多宽：应用可以改控件的高，所以不写死 */}
      {!mac && (
        <span
          ref={refs.button}
          aria-hidden
          className="invisible absolute w-(--height-ui-control-sm)"
        />
      )}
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

/** 后退和前进，放在 TitleBar 的 leading 或 Sidebar 的 titleBar 里。快捷键和鼠标侧键也接好了 */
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
        disabled={!onBack}
        // 退到头时焦点还在这个按钮上，不能丢
        focusableWhenDisabled
        onClick={() => onBack?.()}
      />
      <IconButton
        icon={ChevronRight}
        label="前进"
        shortcut={FORWARD}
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
