"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { X } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusOuter } from "@/components/ui/lib";
import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";
import { dropMotion } from "@/components/ui/parts/transitions";

export type NotificationOptions = {
  /** 写发生了什么，例如“导出完成” */
  title: string;
  description?: ReactNode;
  /** 能直接去做的一件事，点了通知就关。旁边会有“忽略” */
  action?: { label: string; onClick: () => void };
  /** “忽略”换成别的字 */
  dismissLabel?: string;
  /** 一直留着，直到关掉。有 action 的默认留着，其余 5 秒后收起 */
  persistent?: boolean;
};

type Data = Pick<NotificationOptions, "action" | "dismissLabel"> & {
  /** 停留多久，0 是一直留着 */
  stay: number;
};

const manager = BaseToast.createToastManager<Data>();

/** 停留多久，单位毫秒 */
const STAY = 5000;

const show =
  (tone: StatusTone) =>
  ({
    title,
    description,
    action,
    dismissLabel = "忽略",
    persistent = action !== undefined,
  }: NotificationOptions) => {
    const stay = persistent ? 0 : STAY;
    const id = manager.add({
      type: tone,
      title,
      description,
      timeout: stay,
      // 失败的马上念，其他的等读屏念完手上的
      priority: tone === "error" ? "high" : "low",
      data: { action, dismissLabel, stay },
    });
    return () => manager.close(id);
  };

/**
 * 通知 Notification：后台任务完成、有人提到你时用，在任何地方调用。刚点完的操作用轻提示 toast 说明结果。
 * 应用最外层要放一个 <Notifier />。返回的函数用来提前关掉，例如已经在别处处理了
 */
export const notify = {
  info: show("info"),
  success: show("success"),
  warning: show("warning"),
  error: show("error"),
};

/**
 * 放在应用最外层，只放一个。通知停在右上角、顶部栏下面，最多同时 3 条，再来新的就先收起最早的，
 * 有空位了再出来。轻提示在顶部居中，窗口窄到会碰上时，通知往下让
 */
export function Notifier() {
  return (
    <BaseToast.Provider toastManager={manager} limit={3}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          aria-label="通知"
          className="pointer-events-none fixed top-15 right-6 z-60 flex w-93.5 max-w-[calc(100vw-48px)] flex-col gap-3 outline-none max-xl:top-[max(--spacing(15),calc(var(--ui-toaster-bottom,0px)+--spacing(3)))]"
        >
          <Notifications />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function Notifications() {
  const { toasts } = BaseToast.useToastManager<Data>();
  // 被挤下去的先不计时，有空位再出来时从头算
  useEffect(() => {
    for (const { id, limited, timeout, data } of toasts) {
      const stay = limited ? 0 : data?.stay;
      if (timeout !== stay) manager.update(id, { timeout: stay });
    }
  }, [toasts]);
  return toasts.map((item) => {
    const { action, dismissLabel } = item.data ?? {};
    const close = () => manager.close(item.id);
    return (
      <BaseToast.Root
        key={item.id}
        toast={item}
        swipeDirection={[]}
        className={cx(
          "pointer-events-auto flex gap-3 rounded-ui-md bg-ui-bg-raised p-4 shadow-ui-lg data-limited:hidden forced-colors:border",
          focusOuter,
          dropMotion,
        )}
      >
        <StatusIcon tone={(item.type ?? "info") as StatusTone} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <BaseToast.Title className="text-ui-md font-semibold break-words text-ui-text-primary" />
            <BaseToast.Description className="text-ui-sm break-words text-ui-text-secondary" />
          </div>
          {action && (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  // 正在收起的时候又点了一下
                  if (item.transitionStatus === "ending") return;
                  close();
                  action.onClick();
                }}
              >
                {action.label}
              </Button>
              <Button variant="ghost" size="sm" onClick={close}>
                {dismissLabel}
              </Button>
            </div>
          )}
        </div>
        <IconButton icon={X} label="关闭" size="sm" tooltip={false} onClick={close} />
      </BaseToast.Root>
    );
  });
}
