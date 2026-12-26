"use client";

import { type FormEvent, useLayoutEffect, useRef, useState } from "react";
import { useReady, useReturn, useSubmit } from "./use-submit";

/** 每一项哪里没填好。键和输入框的 name 一样，先后和页面上一样 */
export type FormErrors<Data> = Partial<Record<keyof Data & string, string>>;

/**
 * 交给接口。没做成时返回原因，写在按钮上面；说得清是哪一项的，返回那一项的，例如
 * { email: "这个邮箱注册过了" }，写在它下面。抛出错误、"use server" 的规矩和 Submit 一样
 */
export type SubmitForm<Data> = (data: Data) => Promise<string | FormErrors<Data> | void>;

/**
 * 表单：点了提交才检查，停到第一处没填好的；等结果的时候不让改；接口说哪一项不对，也停到那一项。
 * 填的内容由浏览器记着，不受控，脚本接上之前打的字才不会丢
 */
export function useForm<Data>({
  read,
  check,
  onSubmit,
  errors: initialErrors = {},
  failure: initialFailure,
}: {
  /** 从表单里取出要交的内容。text 去掉了前后的空格 */
  read: (form: FormData, text: (name: keyof Data & string) => string) => Data;
  check: (data: Data) => FormErrors<Data>;
  onSubmit: SubmitForm<Data>;
  /** 打开时就写着的，例如在服务端检查完、重新输出这一页 */
  errors?: FormErrors<Data>;
  failure?: string;
}) {
  type Name = keyof Data & string;
  const ready = useReady();
  const [errors, setErrors] = useState(initialErrors);
  /** 第几次查出没填好的 */
  const [round, setRound] = useState(0);
  /** 上次提交时有几处没填好。改的时候不跟着变，顶上写着几处的横幅才不会忽然没了，把正在填的顶走 */
  const [wrong, setWrong] = useState(Object.keys(initialErrors).length);
  const form = useRef<HTMLFormElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { status, failure, submit, clear, restart } = useSubmit<Data, FormErrors<Data>>(
    onSubmit,
    initialFailure,
  );
  const busy = status !== "idle";
  useReturn(status === "done", () => {
    form.current?.reset();
    restart();
  });

  const reject = (found: FormErrors<Data>) => {
    setErrors(found);
    setWrong(Object.keys(found).length);
    setRound((count) => count + 1);
  };
  // 等输入框能用了再移焦点
  useLayoutEffect(() => {
    if (round === 0) return;
    const [first] = Object.keys(errors);
    const field = form.current?.elements.namedItem(first ?? "");
    if (!(field instanceof HTMLElement)) return;
    field.focus({ preventScroll: true });
    // 看不见又改不了几位，直接重新输
    if (field instanceof HTMLInputElement && field.type === "password") field.select();
    // 复选、下拉选择会把焦点转给看得见的那个
    const shown = document.activeElement;
    if (!shown) return;
    // 已经看得清楚就不滚，顶上的说明才不会被推走。要滚就停在中间，上下固定的栏都挡不住
    const { top, bottom } = shown.getBoundingClientRect();
    if (top < 120 || bottom > innerHeight - 160) shown.scrollIntoView({ block: "center" });
  }, [round]);

  /** 改过的那一项不再标红 */
  const fixed = (name: Name) =>
    setErrors((all) => {
      const { [name]: gone, ...rest } = all;
      return gone === undefined ? all : (rest as FormErrors<Data>);
    });

  return {
    status,
    failure,
    errors,
    wrong,
    ready,
    form: {
      ref: form,
      method: "post",
      noValidate: true,
      onSubmit: async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy) return;
        const values = new FormData(event.currentTarget);
        const data = read(values, (name) => String(values.get(name) ?? "").trim());
        const found = check(data);
        clear();
        if (Object.keys(found).length > 0) return reject(found);
        setErrors({});
        setWrong(0);
        // 在输入框里按回车也能提交，输入框马上会锁住，焦点先移到按钮上才不会丢
        button.current?.focus();
        const wrong = await submit(data);
        if (wrong) reject(wrong);
      },
    },
    /** 传给输入框 */
    field: (name: Name) => ({
      name,
      disabled: busy,
      error: errors[name],
      onValueChange: () => fixed(name),
    }),
    /** 传给“同意条款” */
    consent: (name: Name) => ({
      name,
      disabled: busy,
      error: errors[name],
      onCheckedChange: () => fixed(name),
    }),
    /** 传给提交按钮。做成以后一直转，直到换页或者换成结果 */
    button: {
      ref: button,
      type: ready ? ("submit" as const) : ("button" as const),
      loading: busy,
    },
  };
}
