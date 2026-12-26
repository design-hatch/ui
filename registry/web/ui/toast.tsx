"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { Button } from "@/components/ui/button";
import { cx, focusRing } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";
import { toastMotion } from "@/components/ui/transitions";

const manager = BaseToast.createToastManager<ToastData>();

type ToastTone = "neutral" | "success" | "error" | "loading";

/** 只放“查看”“重试”这类下一步，不放“撤销”。会跳转的写 href */
export type ToastAction = { label: string } & (
  { href: string; onClick?: undefined } | { onClick: () => void; href?: undefined }
);

export type ToastOptions = { action?: ToastAction };

type ToastData = { action?: ToastAction };

/** 停留多久，单位毫秒。0 是一直留着 */
const STAY: Record<ToastTone, number> = { neutral: 3000, success: 3000, error: 6000, loading: 0 };
/** 带操作的停留久一些，来得及点 */
const STAY_WITH_ACTION = 8000;

const content = (tone: ToastTone, title: string, { action }: ToastOptions = {}) => ({
  type: tone,
  title,
  timeout: action && tone !== "loading" ? STAY_WITH_ACTION : STAY[tone],
  // 失败的马上念，其他的等读屏念完手上的
  priority: tone === "error" ? ("high" as const) : ("low" as const),
  // 每次都写，换成结果时原来的操作才会去掉
  data: { action },
});

const show = (tone: ToastTone) => (title: string, options?: ToastOptions) => {
  manager.add(content(tone, title, options));
};

/**
 * 轻提示 Toast：告诉用户操作的结果，几秒后自动消失。在任何地方调用，不用在组件里，但只能在浏览器里调用。
 * 项目最外层要放一个 <Toaster />。出错而且需要处理的，用横幅或对话框，不用它
 */
export const toast = {
  /** 只有文字，例如“链接已复制” */
  text: show("neutral"),
  success: show("success"),
  error: show("error"),
  /** 一直留着，直到用返回的函数换成结果，或者关掉 */
  loading(title: string, options?: ToastOptions) {
    const id = manager.add(content("loading", title, options));
    const settle = (tone: ToastTone) => (text: string, next?: ToastOptions) =>
      manager.update(id, content(tone, text, next));
    return {
      success: settle("success"),
      error: settle("error"),
      close: () => manager.close(id),
    };
  },
};

/**
 * 放在项目最外层，只放一个，要在路由和 LinkProvider 里面，操作里的链接才能用。
 * 桌面出现在顶部导航下面，手机出现在底部操作栏上面，最多同时 3 条。
 * 鼠标停在上面、键盘停到里面时不会消失；按 F6 能从页面任何地方过去，再按一次回来
 */
export function Toaster() {
  return (
    <BaseToast.Provider toastManager={manager} limit={3}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          aria-label="提示"
          className="pointer-events-none fixed inset-x-0 bottom-26 z-60 flex flex-col-reverse items-center gap-2 px-4 outline-none ui-tablet:top-22 ui-tablet:bottom-auto ui-tablet:flex-col"
        >
          <Toasts />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function Toasts() {
  const { toasts } = BaseToast.useToastManager<ToastData>();
  return toasts.map((item) => {
    const action = item.data?.action;
    return (
      <BaseToast.Root
        key={item.id}
        toast={item}
        swipeDirection={[]}
        className={cx(
          "pointer-events-auto flex min-h-12 max-w-full items-center gap-3 rounded-ui-full bg-ui-bg-raised py-3 pl-5 shadow-ui-lg data-limited:hidden ui-tablet:max-w-120",
          action ? "pr-3" : "pr-5",
          focusRing,
          toastMotion,
        )}
      >
        {item.type === "loading" ? (
          <Spinner />
        ) : (
          (item.type === "success" || item.type === "error") && <StatusIcon tone={item.type} />
        )}
        <BaseToast.Title
          render={<p />}
          className="min-w-0 text-ui-lg font-medium wrap-anywhere text-ui-text-primary"
        />
        {action && <Action action={action} onDone={() => manager.close(item.id)} />}
      </BaseToast.Root>
    );
  });
}

/** 高 36，上下各让出 6，不把整条撑高。触屏上点按的范围往外扩到 44 */
const ACTION =
  "-my-1.5 min-h-9! pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-1";

function Action({ action, onDone }: { action: ToastAction; onDone: () => void }) {
  if (action.href !== undefined)
    return (
      <Button href={action.href} onClick={onDone} variant="ghost" size="md" className={ACTION}>
        {action.label}
      </Button>
    );
  return (
    <Button
      onClick={() => {
        action.onClick();
        onDone();
      }}
      variant="ghost"
      size="md"
      className={ACTION}
    >
      {action.label}
    </Button>
  );
}
