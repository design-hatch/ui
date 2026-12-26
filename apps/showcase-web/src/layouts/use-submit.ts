"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * 交给接口去做。没做成时返回写给人看的原因，也可以直接抛出错误；做成了什么都不返回。
 * 从服务端的页面传进来时，要是写了 "use server" 的函数。成功以后要换页的，例如登录，在里面用 redirect()，
 * 或者在浏览器里等它成功了再用路由跳转
 */
export type Submit<Value = void> = (value: Value) => Promise<string | void>;

/** 接口抛出错误时说不出原因，多半是没连上 */
export const NOT_SENT = "没有成功，请检查网络后重试";

/** Next.js 的 redirect() 靠抛出错误来跳转，这时已经做成了 */
const isRedirect = (error: unknown) =>
  error instanceof Error && "digest" in error && String(error.digest).startsWith("NEXT_REDIRECT");

/**
 * 提交一次，等结果的时候再点、再按回车都不算。抛出错误也接住，按钮不会一直停在加载。
 * 接口还能返回别的，例如每一项的原因，也算没做成，由 submit() 原样交回来
 */
export function useSubmit<Value = void, Detail extends object = never>(
  onSubmit: (value: Value) => Promise<string | Detail | void>,
  /** 打开时就写着的原因 */
  initialFailure?: string,
) {
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [failure, setFailure] = useState(initialFailure);
  // 同一瞬间按两下，第二下还看不到新的 status
  const ready = useRef(true);

  const submit = async (value: Value) => {
    if (!ready.current) return;
    ready.current = false;
    setStatus("busy");
    setFailure(undefined);
    let reason: string | Detail | void;
    try {
      reason = await onSubmit(value);
    } catch (error) {
      reason = isRedirect(error) ? undefined : NOT_SENT;
    }
    ready.current = true;
    setStatus(reason ? "idle" : "done");
    if (typeof reason === "object") return reason;
    setFailure(reason || undefined);
  };
  /** 让上一次的原因消失 */
  const clear = () => setFailure(undefined);
  /** 做成以后又能再做一次 */
  const restart = () => setStatus("idle");
  return { status, failure, submit, clear, restart };
}

/**
 * 做成以后换了页，再按返回键回来时，看到的可能还是离开时的样子：表单锁着，密码也还在。
 * 两种情况都调用 restart 重新开始：Next.js 打开 cacheComponents 以后，离开的页面只是藏起来，藏的时候就清掉；
 * 整页跳走的，浏览器会把页面原样摆回来，摆回来的时候再清
 */
export function useReturn(done: boolean, restart: () => void) {
  useLayoutEffect(() => {
    if (!done) return;
    const shown = (event: PageTransitionEvent) => {
      if (event.persisted) restart();
    };
    addEventListener("pageshow", shown);
    return () => {
      removeEventListener("pageshow", shown);
      restart();
    };
  }, [done]);
}

const never = () => () => {};

/**
 * 脚本接上了没有。填得多的表单，接上以前提交按钮先写成 type="button"：
 * 这时点了、按了回车都不会提交，不然浏览器会自己提交一次，填的内容全没了。
 * 只有一个输入框的例外，按回车照样提交，要在最前面多放一个 <button type="submit" disabled hidden />。
 * <form> 上都写 method="post"：万一还是提交了，密码也不会跑进网址
 */
export const useReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
