"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { type MouseEvent, type ReactNode, useEffect, useRef } from "react";
import { focusRing, mergeClasses } from "../common/lib.ts";
import { Spinner } from "./spinner.tsx";
import { StatusIcon } from "./status-icon.tsx";
import { toastMotion } from "../parts/transitions.ts";

const manager = BaseToast.createToastManager<ToastData>();

/** 有几个 <Toaster /> 在接收 */
let receivers = 0;
/** 还没发出去的，按先后排着。只在浏览器里存：服务端的变量是所有访客共用的 */
const waiting: (() => void)[] = [];

function flush() {
  if (receivers > 0) for (const run of waiting.splice(0)) run();
}

/** 稍等一下再发：提交成功时一般先提示、接着关对话框，等它关了再出现，位置和方向才对。还没有 <Toaster /> 就一直存着 */
function send(run: () => void) {
  if (typeof window === "undefined") return;
  waiting.push(run);
  setTimeout(flush);
}

type ToastTone = "neutral" | "success" | "error" | "loading";

export type ToastOptions = {
  /**
   * 右边的一个操作，放 <Button variant="ghost" size="md">，会跳转的写 href。只放“查看”“重试”这类下一步，不放“撤销”。
   * 点了先关掉这一条，再执行它的 onClick
   */
  action?: ReactNode;
};

type ToastData = { action?: ReactNode };

/** 停留多久，单位毫秒。0 是一直留着 */
const STAY: Record<ToastTone, number> = { neutral: 3000, success: 3000, error: 6000, loading: 0 };
/** 带操作的停留久一些，来得及点 */
const STAY_WITH_ACTION = 8000;

const content = (tone: ToastTone, title: ReactNode, { action }: ToastOptions = {}) => ({
  type: tone,
  title,
  timeout: action && tone !== "loading" ? STAY_WITH_ACTION : STAY[tone],
  // 失败的马上念，其他的等读屏念完手上的。带操作的不能用 high：整条会对读屏藏起来，摸不到按钮
  priority: tone === "error" && !action ? ("high" as const) : ("low" as const),
  // 每次都写，换成结果时原来的操作才会去掉
  data: { action },
});

const show = (tone: ToastTone) => (title: ReactNode, options?: ToastOptions) => {
  send(() => manager.add(content(tone, title, options)));
};

/**
 * 轻提示 Toast：告诉用户操作的结果，几秒后自动消失。在任何地方调用，不用在组件里，但只能在浏览器里调用。
 * 项目最外层要放一个 <Toaster />，页面一打开就调用的会等它准备好再出现。出错而且需要处理的，用横幅或对话框，不用它
 */
export const toast = {
  /** 只有文字，例如“链接已复制” */
  text: show("neutral"),
  success: show("success"),
  error: show("error"),
  /** 一直留着，直到用返回的函数换成结果，或者关掉 */
  loading(title: ReactNode, options?: ToastOptions) {
    let id = "";
    send(() => {
      id = manager.add(content("loading", title, options));
    });
    const settle = (tone: ToastTone) => (text: ReactNode, next?: ToastOptions) =>
      send(() => manager.update(id, content(tone, text, next)));
    return {
      success: settle("success"),
      error: settle("error"),
      close: () => send(() => manager.close(id)),
    };
  },
};

const PLACES = {
  top: "ui-tablet:top-[calc(var(--height-ui-header-lg)+1rem)] ui-tablet:bottom-auto ui-tablet:flex-col ui-tablet:[--ui-toast-from:-0.5rem]",
  bottom: "ui-tablet:bottom-8",
};

export type ToasterProps = {
  /** 平板起出现在哪里：顶部导航下面，或者底部。手机上一直在底部，有对话框时换到顶部 */
  placement?: keyof typeof PLACES;
  /** 改整叠的位置，例如手机上没有底部操作栏时写 bottom-6 */
  className?: string;
  classNames?: {
    /** 每一条：圆角、留白、最宽多少 */
    box?: string;
    title?: string;
  };
};

/** 手机上有对话框打开时。data-dialog 写在 dialog.tsx 里 */
const UNDER_DIALOG =
  "max-ui-tablet:in-[body:has([data-dialog][data-open])]:top-[max(1rem,env(safe-area-inset-top))] max-ui-tablet:in-[body:has([data-dialog][data-open])]:bottom-auto max-ui-tablet:in-[body:has([data-dialog][data-open])]:flex-col max-ui-tablet:in-[body:has([data-dialog][data-open])]:[--ui-toast-from:-0.5rem]";

/**
 * 放在项目最外层，只放一个，要在路由和 LinkProvider 里面，操作里的链接才能用。
 * 平板起出现在顶部导航下面；手机出现在底部操作栏上面，有对话框时换到顶部，不挡它的按钮。最多同时 3 条。
 * 鼠标停在上面、键盘停到里面时不会消失；按 F6 能从页面任何地方过去，再按一次回来，按 Esc 关掉
 */
export function Toaster({ placement = "top", className, classNames }: ToasterProps) {
  useEffect(() => {
    receivers += 1;
    flush();
    return () => {
      receivers -= 1;
    };
  }, []);

  const touch = useRef(false);
  /** 触摸后浏览器会补一次鼠标移入，却没有移出，照鼠标悬停处理就一直不消失 */
  const ignoreTouch = (event: { preventBaseUIHandler: () => void }) => {
    if (touch.current) event.preventBaseUIHandler();
  };

  return (
    <BaseToast.Provider toastManager={manager} limit={3}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          aria-label="提示"
          onPointerEnter={(event) => {
            touch.current = event.pointerType === "touch";
          }}
          onMouseEnter={ignoreTouch}
          onMouseMove={ignoreTouch}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            // 只关轻提示，不让下面的对话框也跟着关。停在某一条上时 Base UI 会关那一条
            event.stopPropagation();
            if (event.target === event.currentTarget) manager.close();
          }}
          className={mergeClasses(
            "pointer-events-none fixed inset-x-0 z-60 flex items-center gap-2 px-4 outline-none",
            "bottom-26 flex-col-reverse [--ui-toast-from:0.5rem]",
            UNDER_DIALOG,
            PLACES[placement],
            className,
          )}
        >
          <Toasts classNames={classNames} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function Toasts({ classNames }: Pick<ToasterProps, "classNames">) {
  const { toasts } = BaseToast.useToastManager<ToastData>();
  return toasts.map((item) => {
    const action = item.data?.action;
    return (
      <BaseToast.Root
        key={item.id}
        toast={item}
        swipeDirection={[]}
        className={mergeClasses(
          "pointer-events-auto flex min-h-12 max-w-full items-center gap-3 rounded-ui-full ground-ui-raised bg-ui-bg-raised py-3 pl-5 shadow-ui-lg data-limited:hidden ui-tablet:max-w-120 forced-colors:border",
          action ? "pr-3" : "pr-5",
          focusRing,
          toastMotion,
          classNames?.box,
        )}
      >
        {item.type === "loading" ? (
          <Spinner />
        ) : (
          (item.type === "success" || item.type === "error") && <StatusIcon tone={item.type} />
        )}
        <BaseToast.Title
          render={<p />}
          className={mergeClasses(
            "min-w-0 text-ui-lg font-ui-medium wrap-anywhere text-ui-text-primary",
            classNames?.title,
          )}
        />
        {action && (
          <div onClickCapture={(event) => onAction(event, item.id)} className={ACTION}>
            {action}
          </div>
        )}
      </BaseToast.Root>
    );
  });
}

/** 里面的按钮高 36，上下各让出 6，不把整条撑高。触屏上点按的范围往外扩到 44 */
const ACTION =
  "-my-1.5 flex shrink-0 *:min-h-9 pointer-coarse:*:before:absolute pointer-coarse:*:before:inset-x-0 pointer-coarse:*:before:-inset-y-1";

/** 先关掉这一条再执行：焦点先回到原来的地方，执行时再提示、打开对话框，都不会受它影响 */
function onAction(event: MouseEvent, id: string) {
  if (event.target instanceof Element && event.target.closest("a, button")) manager.close(id);
}
