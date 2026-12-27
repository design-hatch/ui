"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { useState } from "react";
import { cx, focusOuter, noDrag } from "@/components/ui/lib";
import { floatingShadow } from "@/components/ui/parts/floating";
import { riseMotion } from "@/components/ui/parts/transitions";
import { createHosts } from "@/components/ui/parts/window-hosts";
import { usePopupContainer } from "@/components/ui/platform";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";

type Manager = ReturnType<typeof BaseToast.createToastManager>;
type ToastType = "text" | "success" | "error" | "loading";

const { send, useHost } = createHosts<Manager>();

const content = (type: ToastType, title: string) => ({
  type,
  title,
  // 停 4 秒。0 是一直留着
  timeout: type === "loading" ? 0 : 4000,
  // 失败的马上念，其他的等读屏念完手上的
  priority: type === "error" ? ("high" as const) : ("low" as const),
});

const show = (type: ToastType) => (title: string) =>
  send((manager) => void manager.add(content(type, title)));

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
    let shown: { manager: Manager; id: string } | undefined;
    send((manager) => {
      shown = { manager, id: manager.add(content("loading", title)) };
    });
    // 换成结果时去找原来的那一条，不管现在在用哪个窗口
    const settle = (type: ToastType) => (text: string) =>
      send(() => shown?.manager.update(shown.id, content(type, text)));
    return {
      success: settle("success"),
      error: settle("error"),
      close: () => send(() => shown?.manager.close(shown.id)),
    };
  },
};

export type ToasterProps = {
  /**
   * 离窗口底边多远，让开最下面的那一块：什么都没有时 24，有状态栏时 60，
   * 有悬浮工具条、消息输入栏时在它上面 12
   */
  bottom?: number;
};

/**
 * 放在窗口最外层，每个窗口只放一个。轻提示出现在底部居中，最多同时 3 条，新的在下面。
 * 鼠标停在上面、切到别的应用时不会消失；按 F6 能过去，再按一次回来，按 Esc 关掉
 */
export function Toaster({ bottom = 24 }: ToasterProps) {
  const [manager] = useState(() => BaseToast.createToastManager());
  useHost(manager);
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
          style={{ bottom }}
          className="pointer-events-none absolute inset-x-0 z-60 flex flex-col-reverse items-center gap-2 px-6 outline-none"
        >
          <Toasts />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function Toasts() {
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((item) => (
    <BaseToast.Root
      key={item.id}
      toast={item}
      swipeDirection={[]}
      className={cx(
        "pointer-events-auto flex min-h-10 max-w-[min(100%,30rem)] items-center gap-2 rounded-ui-lg bg-ui-bg-raised py-2 pr-4 data-limited:hidden",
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
