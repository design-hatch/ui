"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { cx, focusOuter } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";
import { dropMotion } from "@/components/ui/parts/transitions";

const manager = BaseToast.createToastManager();

type ToastType = "text" | "success" | "error" | "loading";

/** 停留多久，单位毫秒。0 是一直留着 */
const STAY: Record<ToastType, number> = { text: 3000, success: 3000, error: 6000, loading: 0 };

const options = (type: ToastType, title: string) => ({
  type,
  title,
  timeout: STAY[type],
  // 失败的马上念，其他的等读屏念完手上的
  priority: type === "error" ? ("high" as const) : ("low" as const),
});

const show = (type: ToastType) => (title: string) => {
  manager.add(options(type, title));
};

/**
 * 轻提示 Toast：在任何地方调用，不用在组件里。只说明结果，不放按钮。
 * 应用最外层要放一个 <Toaster />
 */
export const toast = {
  text: show("text"),
  success: show("success"),
  /** 写怎么办，例如“保存失败，请重试” */
  error: show("error"),
  /** 一直留着，直到用返回的函数换成结果，或者关掉 */
  loading(title: string) {
    const id = manager.add(options("loading", title));
    return {
      success: (text: string) => manager.update(id, options("success", text)),
      error: (text: string) => manager.update(id, options("error", text)),
      close: () => manager.close(id),
    };
  },
};

/** 轻提示占到离屏幕顶多远，写在 html 上。窗口窄时通知看着它往下让，见 notification.tsx */
const BOTTOM = "--ui-toaster-bottom";

function watchBottom(element: HTMLElement | null) {
  if (!element) return;
  const root = document.documentElement;
  const observer = new ResizeObserver(() => {
    const { height, bottom } = element.getBoundingClientRect();
    root.style.setProperty(BOTTOM, `${height > 0 ? bottom : 0}px`);
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    root.style.removeProperty(BOTTOM);
  };
}

/** 放在应用最外层，只放一个。轻提示出现在屏幕顶部居中，最多同时 3 条 */
export function Toaster() {
  return (
    <BaseToast.Provider toastManager={manager} limit={3}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          ref={watchBottom}
          aria-label="提示"
          className="pointer-events-none fixed inset-x-0 top-[calc(--spacing(6)+env(safe-area-inset-top))] z-60 flex flex-col items-center gap-2 outline-none"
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
        "pointer-events-auto flex min-h-10 max-w-[min(480px,calc(100vw-48px))] items-center gap-2 rounded-ui-md bg-ui-bg-raised px-4 py-2 shadow-ui-lg data-limited:hidden forced-colors:border",
        focusOuter,
        dropMotion,
      )}
    >
      {item.type === "loading" ? (
        <Spinner />
      ) : (
        item.type !== "text" && <StatusIcon tone={item.type === "error" ? "error" : "success"} />
      )}
      <BaseToast.Title className="min-w-0 text-ui-md font-medium text-ui-text-primary" />
    </BaseToast.Root>
  ));
}
