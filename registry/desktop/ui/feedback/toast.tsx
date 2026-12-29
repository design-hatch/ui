"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { type CSSProperties, useEffect, useState } from "react";
import { cx, focusEdge, focusOuter, noDrag } from "@/components/ui/lib";
import { floatingShadow } from "@/components/ui/parts/floating";
import { putResult } from "@/components/ui/parts/toast-result";
import { riseMotion } from "@/components/ui/parts/transitions";
import { createHosts } from "@/components/ui/parts/window-hosts";
import { usePopupContainer } from "@/components/ui/platform";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";

type ToastType = "text" | "success" | "error" | "loading";
type Host = {
  manager: ReturnType<typeof BaseToast.createToastManager>;
  /** 被新的挤出去、现在看不见的 */
  hidden: Set<string>;
};

const { send, useHost } = createHosts<Host>("Toaster");

const STAY = 4000;

const content = (type: ToastType, title: string) => ({
  type,
  title,
  // 停 4 秒，0 是一直留着。窗口没有焦点时先不算时间，见 Toasts
  timeout: type === "loading" || !document.hasFocus() ? 0 : STAY,
  // 失败的马上念，其他的等读屏念完手上的
  priority: type === "error" ? ("high" as const) : ("low" as const),
});

const show = (type: ToastType) => (title: string) =>
  send(({ manager }) => void manager.add(content(type, title)));

/**
 * 轻提示 Toast：在任何地方调用，不用在组件里。只说明结果，不放按钮。
 * 不能恢复的操作，先用 confirm() 问，不靠它反悔。窗口里要放一个 <Toaster />
 */
export const toast = {
  text: show("text"),
  success: show("success"),
  /** 写怎么办，例如“保存失败，请重试” */
  error: show("error"),
  /** 一直留着，直到用返回的函数换成结果，或者关掉 */
  loading(title: string) {
    let shown: { host: Host; id: string } | undefined;
    send((host) => {
      shown = { host, id: host.manager.add(content("loading", title)) };
    });
    // 换成结果时去找原来的那一条，不管现在在用哪个窗口
    const settle = (type: ToastType) => (text: string) =>
      send(() => {
        if (!shown) return;
        const { manager, hidden } = shown.host;
        shown.id = putResult(manager, hidden, shown.id, content(type, text));
      });
    return {
      success: settle("success"),
      error: settle("error"),
      close: () => send(() => shown?.host.manager.close(shown.id)),
    };
  },
};

export type ToasterProps = {
  /**
   * 离窗口底边多远。不传时是 24，有状态栏时自己让到 60；
   * 下面还有悬浮工具条、消息输入栏时才写，在它上面 12
   */
  bottom?: number;
};

/**
 * 放在窗口最外层，每个窗口只放一个。轻提示出现在底部居中，最多同时 3 条，新的在下面。
 * 鼠标停在上面、切到别的应用时不会消失；对话框开着时让到顶上，也不挡点按。按 F6 能过去，再按一次回来，按 Esc 关掉
 */
export function Toaster({ bottom }: ToasterProps) {
  const [host] = useState((): Host => ({
    manager: BaseToast.createToastManager(),
    hidden: new Set(),
  }));
  useHost(host);
  const { manager } = host;
  return (
    <BaseToast.Provider toastManager={manager} limit={3}>
      <BaseToast.Portal container={usePopupContainer()}>
        <BaseToast.Viewport
          aria-label="提示"
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            // 只关轻提示，不让下面的对话框也跟着关。停在某一条上时 Base UI 会关那一条
            event.stopPropagation();
            if (event.target === event.currentTarget) manager.close();
          }}
          style={
            bottom === undefined
              ? undefined
              : ({ "--toast-bottom": `${bottom}px` } as CSSProperties)
          }
          className={cx(
            "[--toast-bottom:24px] in-[[data-window]:has([data-status-bar])]:[--toast-bottom:60px]",
            "pointer-events-none absolute inset-x-6 bottom-(--toast-bottom) z-60 mx-auto flex w-fit max-w-120 flex-col-reverse items-center gap-2 rounded-ui-lg",
            // 对话框的按钮在下面，让到顶上去
            "in-[[data-window]:has([data-modal][data-open])]:top-2 in-[[data-window]:has([data-modal][data-open])]:bottom-auto",
            focusEdge,
            "focus-visible:outline-offset-4",
          )}
        >
          <Toasts hidden={host.hidden} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function Toasts({ hidden }: Pick<Host, "hidden">) {
  const { toasts, update } = BaseToast.useToastManager();
  useEffect(() => {
    hidden.clear();
    for (const { id, limited } of toasts) if (limited) hidden.add(id);
    // 窗口没有焦点时出来的，等人回来才开始算时间。Base UI 只在“有过焦点又没了”时才停
    const waiting = toasts.filter(({ type, timeout }) => type !== "loading" && timeout === 0);
    if (waiting.length === 0) return;
    const start = () => {
      for (const { id } of waiting) update(id, { timeout: STAY });
    };
    window.addEventListener("focus", start);
    return () => window.removeEventListener("focus", start);
  }, [toasts, hidden, update]);
  return toasts.map((item) => (
    <BaseToast.Root
      key={item.id}
      toast={item}
      swipeDirection={[]}
      className={cx(
        "pointer-events-auto flex min-h-10 max-w-full items-center gap-2 rounded-ui-lg bg-ui-bg-raised py-2 pr-4 data-limited:hidden",
        "in-[[data-window]:has([data-modal][data-open])]:pointer-events-none",
        item.type === "text" ? "pl-4" : "pl-3",
        floatingShadow,
        noDrag,
        focusOuter,
        riseMotion,
      )}
    >
      {item.type === "loading" ? (
        <Spinner />
      ) : (
        (item.type === "success" || item.type === "error") && <StatusIcon tone={item.type} />
      )}
      <BaseToast.Title
        render={<div />}
        className="min-w-0 text-ui-sm font-medium wrap-anywhere text-ui-text-primary"
      />
    </BaseToast.Root>
  ));
}
