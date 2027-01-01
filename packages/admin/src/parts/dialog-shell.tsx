"use client";

import { createContext, type ReactNode, useLayoutEffect, useRef, useState } from "react";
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

/**
 * 点了 DialogSubmit、在输入框里按回车。做完自己关，返回 Promise 时等它完成，中间转圈、关不掉。
 * 填写的内容可以从 data 里按输入框的 name 取，不用每个都受控。
 * 没填对、没提交成功这类预料中的失败返回 false，留着让人再试。抛出错误也留着，但会当成程序出错上报
 */
export type DialogSubmitHandler = (data: FormData) => void | boolean | Promise<void | boolean>;

type Submitting = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 外面说的正在提交 */
  busy: boolean;
  onSubmit?: DialogSubmitHandler;
};

/** 对话框、抽屉的提交：返回 Promise 时算正在提交，做完了关掉 */
export function useSubmitting({ open, onOpenChange, busy: wantsBusy, onSubmit }: Submitting) {
  const [pending, setPending] = useState(false);
  const busy = wantsBusy || pending;
  /** 第几次打开。关掉或整个拿掉就换下一次，之前没做完的提交作废，不会再关掉后来打开的 */
  const round = useRef(0);
  useLayoutEffect(() => {
    if (!open) return;
    return () => {
      round.current += 1;
      setPending(false);
    };
  }, [open]);

  const submit = async (data: FormData) => {
    // 正在收起时按钮还在，再点一次不重复
    if (busy || !open) return;
    const mine = round.current;
    let result = onSubmit?.(data);
    if (result instanceof Promise) {
      setPending(true);
      try {
        result = await result;
      } finally {
        if (mine === round.current) setPending(false);
      }
    }
    if (result !== false && mine === round.current) onOpenChange(false);
  };
  return { busy, submit: onSubmit && submit };
}

export type DialogFormProps = {
  submit?: (data: FormData) => Promise<void>;
  children: ReactNode;
};

/** 里面是表单时包一层，在输入框里按回车也会提交 */
export function DialogForm({ submit, children }: DialogFormProps) {
  if (!submit) return children;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        // 弹层在 React 里还是外面表单的下级，不让外面的表单也跟着提交
        event.stopPropagation();
        void submit(new FormData(event.currentTarget));
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {children}
    </form>
  );
}
