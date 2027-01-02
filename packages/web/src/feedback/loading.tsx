"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { cx, mergeClasses } from "../common/lib.ts";
import { Spinner } from "./spinner.tsx";
import { coverMotion } from "../parts/transitions.ts";

export type LoadingProps =
  | {
      /** inline 接在列表底部，page 占住整页的内容区 */
      type?: "inline" | "page";
      label?: string;
      /** 例如 min-h-80 */
      className?: string;
    }
  | {
      /** 盖住整个屏幕，等任务结束，中间关不掉 */
      type: "overlay";
      open: boolean;
      /** 写正在做什么，例如“正在提交…”。写不下时先变宽，再变高 */
      label: string;
    };

/** 等 1 秒才显示，很快就好的不闪一下。位置一开始就占好，出来时下面的内容不会跳 */
const appear = "transition-opacity delay-1000 duration-ui-normal ease-ui-enter starting:opacity-0";

/**
 * 加载 Loading：不知道进度时用，等待超过 1 秒才显示。整页首次加载优先用骨架屏 Skeleton。
 * overlay 一打开就挡住操作，满 1 秒才看得见，触发它的按钮要自己显示进行中
 */
export function Loading(props: LoadingProps) {
  if (props.type === "overlay") return <Overlay open={props.open} label={props.label} />;
  const { type = "inline", label = "正在加载…", className } = props;
  const inline = type === "inline";
  return (
    <div
      role="status"
      className={mergeClasses(
        "flex w-full items-center justify-center text-ui-md text-ui-text-secondary",
        inline ? "min-h-14 gap-2" : "min-h-40 flex-col gap-3",
        appear,
        className,
      )}
    >
      <Spinner tone={inline ? "neutral" : "brand"} size={inline ? 20 : 40} />
      {label}
    </div>
  );
}

function Overlay({ open, label }: { open: boolean; label: string }) {
  const motion = cx(coverMotion, "delay-1000 data-ending-style:delay-0");
  return (
    // 不接 onOpenChange：按 Esc、点外面都关不掉
    <AlertDialog.Root open={open}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop
          forceRender
          className={cx("fixed inset-0 z-50 bg-ui-bg-overlay", motion)}
        />
        <AlertDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <AlertDialog.Popup
            className={cx(
              "relative flex min-h-32 max-w-60 min-w-32 flex-col items-center justify-center gap-3 rounded-ui-3xl ground-ui-raised bg-ui-bg-raised px-5 py-3 shadow-ui-lg outline-none forced-colors:border",
              // 贴着边的一圈淡影
              "before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:shadow-ui-sm before:shadow-(color:--ui-shadow-lg-color)",
              motion,
            )}
          >
            <Spinner size={40} />
            <AlertDialog.Title
              render={<p />}
              className="text-center text-ui-md font-ui-medium wrap-anywhere text-ui-text-primary"
            >
              {label}
            </AlertDialog.Title>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
