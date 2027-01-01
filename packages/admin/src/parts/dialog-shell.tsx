"use client";

import { createContext, type ReactNode, useRef, useState } from "react";
import { cx } from "../common/lib.ts";
import { backdropMotion, centerMotion } from "./transitions.ts";

// 对话框、抽屉、确认框共用的部分

/**
 * 遮罩：盖住整个屏幕，侧边菜单和顶部栏也在下面。
 * 弹窗、抽屉和下拉、气泡都是 z-50，后打开的在上面；通知和轻提示是 z-60，一直在最上面
 */
export const overlayBox = "fixed inset-0 z-50 bg-ui-bg-overlay";
export const overlayClass = cx(overlayBox, backdropMotion);

/** 屏幕正中的一块，四周至少留 24 */
export const centerBox = cx(
  "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-48px)] max-w-[calc(100vw-48px)] -translate-1/2 rounded-ui-lg bg-ui-bg-raised ground-ui-raised shadow-ui-lg outline-none forced-colors:border",
  centerMotion,
);

/** 正在提交：里面的 DialogSubmit 转圈，DialogClose 点不了 */
export const DialogBusy = createContext(false);

/** 对话框和抽屉打开时焦点放哪里：第一个输入框，没有就是最后一个能点的按钮，一般是主要按钮 */
export function useFirstFocus() {
  const body = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  return {
    body,
    actions,
    initialFocus: () =>
      body.current?.querySelector<HTMLElement>(FIELDS) ??
      [...(actions.current?.querySelectorAll<HTMLElement>("button:enabled") ?? [])].at(-1) ??
      true,
  };
}

const FIELDS =
  "input:not([type=hidden],[aria-hidden=true]):enabled, textarea:enabled, [role=combobox]:enabled";

/** 提交做什么。返回 Promise 时，做完之前都算正在提交 */
export type DialogSubmitHandler = () => unknown;

/** 正在提交：外面说的，或者 onSubmit 返回的 Promise 还没做完 */
export function useSubmitting(busy: boolean, onSubmit?: DialogSubmitHandler) {
  const [pending, setPending] = useState(false);
  return {
    busy: busy || pending,
    submit:
      onSubmit &&
      (async () => {
        const result = onSubmit();
        if (!(result instanceof Promise)) return;
        setPending(true);
        try {
          await result;
        } finally {
          setPending(false);
        }
      }),
  };
}

export type DialogFormProps = {
  /** 这时按回车不会提交 */
  locked: boolean;
  submit?: () => Promise<void>;
  children: ReactNode;
};

/** 里面是表单时包一层，在输入框里按回车也会提交 */
export function DialogForm({ locked, submit, children }: DialogFormProps) {
  if (!submit) return children;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        // 弹层在 React 里还是外面表单的下级，不让外面的表单也跟着提交
        event.stopPropagation();
        if (!locked) void submit();
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {children}
    </form>
  );
}
