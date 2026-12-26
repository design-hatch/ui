"use client";

import { useRef, useState, useSyncExternalStore } from "react";

/**
 * 交给接口去做。没做成时返回写给人看的原因，也可以直接抛出错误；做成了什么都不返回。
 * 从服务端的页面传进来时，要是写了 "use server" 的函数，里面不要用 redirect()：它靠抛出错误来跳转，会被当成没成功
 */
export type Submit<Value = void> = (value: Value) => Promise<string | void>;

/** 接口抛出错误时说不出原因，多半是没连上 */
const NOT_SENT = "没有成功，请检查网络后重试";

/** 提交一次，等结果的时候再点、再按回车都不算。抛出错误也接住，按钮不会一直停在加载 */
export function useSubmit<Value = void>(onSubmit: Submit<Value>) {
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [failure, setFailure] = useState<string>();
  // 同一瞬间按两下，第二下还看不到新的 status
  const ready = useRef(true);

  const submit = async (value: Value) => {
    if (!ready.current) return;
    ready.current = false;
    setStatus("busy");
    setFailure(undefined);
    let reason: string | void;
    try {
      reason = await onSubmit(value);
    } catch {
      reason = NOT_SENT;
    }
    ready.current = true;
    setFailure(reason || undefined);
    setStatus(reason ? "idle" : "done");
  };
  /** 改了内容就调用，让上一次的原因消失 */
  const clear = () => setFailure(undefined);
  return { status, failure, submit, clear };
}

const never = () => () => {};

/**
 * 脚本接上了没有。填得多的表单，接上以前提交按钮先写成 type="button"：
 * 这时点了、按了回车都不会提交，不然浏览器会自己提交一次，填的内容全没了
 */
export const useReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
