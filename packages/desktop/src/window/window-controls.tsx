"use client";

import { useFocusReturn } from "@ui/base-web/focus-return";
import { Copy, Maximize2, Minus, Square, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { cx, focusInner, focusOuter, layer, mergeClasses, noDrag } from "../common/lib.ts";
import { useWindowState, type WindowActions } from "../parts/window-state.ts";
import { usePlatform } from "../common/platform.tsx";

export type WindowControlsProps = WindowActions & {
  /** 已经最大化：Windows 中间的按钮换成“还原” */
  maximized?: boolean;
  /** 大小固定的窗口是 false：macOS 的绿色圆钮变灰、点不动，Windows 没有中间那个按钮 */
  resizable?: boolean;
  className?: string;
};

/**
 * 窗口控制按钮 WindowControls：macOS 三个圆钮，Windows 三个方按钮，高度跟着标题栏。
 * TitleBar 和 Sidebar 里已经有了，一般不用单独放。颜色照系统画的写死，不跟主题走
 */
export function WindowControls({ className, ...own }: WindowControlsProps) {
  const {
    maximized,
    fullScreen,
    resizable,
    native,
    onClose,
    onMinimize,
    onMaximizedChange,
    onControlsMove,
  } = { ...useWindowState(), ...own };
  const resize = () => onMaximizedChange?.(!maximized);

  if (usePlatform() === "mac") {
    // 全屏时系统把圆钮藏起来，留的位置也一起收掉
    if (fullScreen) return null;
    if (native) return <SystemLights onMove={onControlsMove} className={className} />;
    return (
      <Lights
        onClose={onClose}
        onMinimize={onMinimize}
        onZoom={resizable ? resize : undefined}
        className={className}
      />
    );
  }

  // Electron 的 titleBarOverlay 会把按钮画在页面上面，页面只留出它的宽。Tauri 没有，要自己画
  if (native && !onClose && !onMinimize && !onMaximizedChange)
    return (
      <div
        className={mergeClasses(
          "w-[calc(100vw-env(titlebar-area-x,0px)-env(titlebar-area-width,100vw))] shrink-0",
          className,
        )}
      />
    );
  const buttons = [
    { key: "minimize", label: "最小化", icon: Minus, size: 16, run: onMinimize },
    ...(resizable
      ? [
          maximized
            ? { key: "resize", label: "还原", icon: Copy, size: 12, run: resize }
            : { key: "resize", label: "最大化", icon: Square, size: 12, run: resize },
        ]
      : []),
    { key: "close", label: "关闭窗口", icon: X, size: 16, run: onClose },
  ];
  return (
    <div
      role="group"
      aria-label="窗口"
      className={mergeClasses("flex shrink-0", noDrag, className)}
    >
      {buttons.map(({ key, label, icon: Icon, size, run }) => (
        <button
          key={key}
          type="button"
          aria-label={label}
          onClick={() => run?.()}
          className={cx(
            "flex min-h-10 w-11.5 cursor-default items-center justify-center text-ui-text-primary transition-colors duration-ui-fast",
            "in-data-window-inactive:not-hover:text-ui-text-disabled",
            key === "close"
              ? cx(
                  layer,
                  "hover:bg-[#c42b1c] hover:text-ui-control-knob active:after:bg-ui-bg-pressed",
                )
              : "hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
            focusInner,
          )}
        >
          <Icon size={size} />
        </button>
      ))}
    </div>
  );
}

type LightsProps = Pick<WindowActions, "onClose" | "onMinimize"> & {
  /** 大小固定的窗口不传，绿色的变灰 */
  onZoom?: () => void;
  className?: string;
};

/** 自己画的三个圆钮。进全屏时收掉，焦点在它们上面的要还回去 */
function Lights({ onClose, onMinimize, onZoom, className }: LightsProps) {
  const box = useRef<HTMLDivElement>(null);
  const leave = useFocusReturn(box);
  const lights = [
    { key: "close", label: "关闭窗口", icon: X, color: "bg-[#ff5f57]", run: onClose },
    { key: "minimize", label: "最小化", icon: Minus, color: "bg-[#febc2e]", run: onMinimize },
    { key: "zoom", label: "缩放", icon: Maximize2, color: "bg-[#28c840]", run: onZoom },
  ];
  return (
    <div
      ref={box}
      role="group"
      aria-label="窗口"
      onFocus={leave.onFocus}
      className={mergeClasses(
        "group/lights flex shrink-0 items-center gap-[9px]",
        noDrag,
        className,
      )}
    >
      {lights.map(({ key, label, icon: Icon, color, run }) => {
        const off = key === "zoom" && !run;
        return (
          <button
            key={key}
            type="button"
            aria-label={label}
            disabled={off}
            onClick={() => run?.()}
            className={cx(
              "flex size-3.5 cursor-default items-center justify-center rounded-ui-full text-ui-bg-media forced-colors:border",
              off
                ? "bg-[#cbd2d8] in-[.dark]:bg-[#4a5661]"
                : cx(
                    color,
                    // 和系统一样：窗口没有焦点时是灰的，鼠标移上来就恢复颜色
                    "in-data-window-inactive:not-group-hover/lights:bg-[#cbd2d8]",
                    "in-[.dark]:in-data-window-inactive:not-group-hover/lights:bg-[#4a5661]",
                    layer,
                    "active:after:bg-ui-bg-pressed",
                    focusOuter,
                  ),
            )}
          >
            {/* 停在任意一个上，能点的都显示记号 */}
            {!off && (
              <Icon
                size={9}
                className="invisible group-hover/lights:visible group-has-focus-visible/lights:visible"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

type SystemLightsProps = {
  onMove: WindowActions["onControlsMove"];
  className?: string;
};

/** 系统画圆钮的地方，只留空位。圆钮直径 14，上下居中 */
function SystemLights({ onMove, className }: SystemLightsProps) {
  const spot = useRef<HTMLDivElement>(null);
  const last = useRef<string>(undefined);
  const latest = useRef(onMove);
  useEffect(() => {
    latest.current = onMove;
  });
  // 侧边栏是慢慢收窄的，一直看到它停下来
  useLayoutEffect(() => {
    let left = 20;
    let frame = 0;
    const look = () => {
      const { x, y, width, height } = (spot.current as HTMLElement).getBoundingClientRect();
      // 藏起来时量到的是 0，不算挪了地方
      if (!width) return;
      const at = { x: Math.round(x), y: Math.round(y + height / 2 - 7) };
      // 页面放大以后，算出来的位置没变，外壳换算出来的却变了
      const key = `${at.x} ${at.y} ${devicePixelRatio}`;
      if (last.current !== key) {
        last.current = key;
        left = 20;
        latest.current?.(at);
      }
      if (left-- > 0) frame = requestAnimationFrame(look);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      left = 1;
      look();
    };
    look();
    addEventListener("resize", restart);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", restart);
    };
  });
  return <div ref={spot} className={mergeClasses("w-15 shrink-0", className)} />;
}
