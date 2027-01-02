"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { cx, mergeClasses, noDrag } from "../common/lib.ts";
import { useDialogFocus } from "../parts/dialog-focus.ts";
import { backdrop, floatingShadow, modalMark } from "../parts/floating.ts";
import { keepEvents } from "../parts/keep-events.ts";
import { backdropMotion, centerMotion } from "../parts/transitions.ts";
import { usePopupContainer } from "../common/platform.tsx";
import { Spinner } from "./spinner.tsx";

export type LoadingProps =
  | {
      /** inline 是一行，接在内容后面；panel 占住一整块，底色是那块地方自己的 */
      type?: "inline" | "panel";
      label?: string;
      /** 只用来排布 */
      className?: string;
    }
  | {
      /** 盖住整个窗口，等任务结束 */
      type: "blocking";
      open: boolean;
      /** 写正在做什么，例如“正在打开文件…” */
      label: string;
      /** 点“取消”或按 Esc，每次打开只叫一次。在这里停掉任务，再把 open 改成 false */
      onCancel: () => void;
      cancelLabel?: string;
    };

/** 从出现算起等满 1 秒了没有，很快就好的不闪一下 */
function useWaited(): boolean {
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), 1000);
    return () => clearTimeout(timer);
  }, []);
  return waited;
}

/**
 * 加载 Loading：不知道进度时用，等待超过 1 秒才显示。首次加载优先用骨架屏 SkeletonGroup。
 * blocking 一打开就挡住操作，满 1 秒才看得见
 */
export function Loading(props: LoadingProps) {
  if (props.type === "blocking") return <Blocking {...props} />;
  return <Waiting {...props} />;
}

function Waiting({
  type = "inline",
  label = "正在加载…",
  className,
}: Extract<LoadingProps, { type?: "inline" | "panel" }>) {
  const waited = useWaited();
  const inline = type === "inline";
  return (
    // 位置一开始就占好，出来时旁边的内容不会跳
    <div
      role="status"
      className={mergeClasses("flex", inline ? "min-h-8" : "flex-1 min-h-40", className)}
    >
      <div
        className={cx(
          "flex min-w-0 flex-1 items-center text-ui-sm text-ui-text-secondary",
          "transition-opacity duration-ui-normal ease-ui-enter",
          inline ? "gap-2" : "flex-col justify-center gap-3",
          !waited && "invisible opacity-0",
        )}
      >
        <Spinner tone={inline ? "neutral" : "brand"} size={inline ? 16 : 24} />
        <span className="min-w-0 wrap-anywhere">{label}</span>
      </div>
    </div>
  );
}

type BlockingProps = Extract<LoadingProps, { type: "blocking" }>;

function Blocking({ open, label, onCancel, cancelLabel = "取消" }: BlockingProps) {
  const popup = useRef<HTMLDivElement>(null);
  const { finalFocus, settle } = useDialogFocus(popup, open, undefined);
  /** 停掉任务也要一会儿，这中间再点、再按 Esc 不再叫 */
  const cancelled = useRef(false);
  const [cancelling, setCancelling] = useState(false);
  useLayoutEffect(() => {
    if (!open) return;
    return () => {
      cancelled.current = false;
      setCancelling(false);
    };
  }, [open]);
  const cancel = () => {
    if (!open || cancelled.current) return;
    cancelled.current = true;
    setCancelling(true);
    onCancel();
  };
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(_, { event }) => {
        // 按住 Esc 关掉上一层的，不接着取消这个
        if (!(event instanceof KeyboardEvent && event.repeat)) cancel();
      }}
      onOpenChangeComplete={(now) => {
        // 焦点在拿掉它时才还回去，再等一拍
        if (!now) setTimeout(settle);
      }}
    >
      <AlertDialog.Portal container={usePopupContainer()}>
        <Cover
          popup={popup}
          finalFocus={finalFocus}
          label={label}
          cancelling={cancelling}
          onCancel={cancel}
          cancelLabel={cancelLabel}
        />
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

type CoverProps = Pick<BlockingProps, "label" | "onCancel"> & {
  cancelLabel: string;
  cancelling: boolean;
  popup: RefObject<HTMLDivElement | null>;
  finalFocus: () => HTMLElement | false;
};

/** 每次打开都是新的，重新等 1 秒 */
function Cover({ popup, finalFocus, label, cancelling, onCancel, cancelLabel }: CoverProps) {
  const waited = useWaited();
  return (
    <div {...keepEvents} className="pointer-events-none absolute inset-0 z-50">
      <AlertDialog.Backdrop
        forceRender
        onMouseDown={(event) => event.preventDefault()}
        className={cx(
          backdrop,
          backdropMotion,
          "pointer-events-auto data-ending-style:pointer-events-none",
          !waited && "opacity-0",
        )}
      />
      <AlertDialog.Viewport className="absolute inset-0 z-50 flex items-center justify-center p-6">
        <AlertDialog.Popup
          ref={popup}
          {...modalMark}
          // 不停在“取消”上：接着按的空格、回车不会把它取消掉
          initialFocus={popup}
          finalFocus={finalFocus}
          className={cx(
            "w-70 max-w-full rounded-ui-xl bg-ui-bg-raised ground-ui-raised p-6 outline-none",
            floatingShadow,
            centerMotion,
            noDrag,
            waited ? "pointer-events-auto" : "opacity-0 motion-safe:scale-95",
          )}
        >
          <div className={cx("flex flex-col items-center gap-3", !waited && "invisible")}>
            <Spinner size={40} />
            <AlertDialog.Title
              render={<p />}
              className="max-w-full text-center text-ui-sm font-ui-medium wrap-anywhere text-ui-text-primary"
            >
              {label}
            </AlertDialog.Title>
            <Button variant="secondary" loading={cancelling} onClick={onCancel}>
              {cancelLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Viewport>
    </div>
  );
}
