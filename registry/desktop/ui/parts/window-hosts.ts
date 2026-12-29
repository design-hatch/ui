"use client";

import { useEffect, useRef } from "react";
import { usePopupContainer } from "@/components/ui/platform";

type Host<T> = { value: T; holds: (element: Element | null) => boolean };

/** 等了这么久还没有组件来接，多半是窗口里漏放了 */
const LATE = 3000;

/**
 * 轻提示、confirm() 这类在任何地方都能调、由窗口里的一个组件画出来的，用它对上：
 * 交给正在用的那个窗口；还没有组件在接时先排着，有了再发。name 是那个组件的名字
 */
export function createHosts<T>(name: string) {
  const hosts: Host<T>[] = [];
  const waiting: ((host: T) => void)[] = [];

  const flush = () => {
    const host = hosts.find(({ holds }) => holds(document.activeElement)) ?? hosts.at(-1);
    if (host) for (const run of waiting.splice(0)) run(host.value);
  };

  return {
    send(run: (host: T) => void) {
      // 排队的变量在服务器上是所有人共用的，所以只在浏览器里存
      if (typeof window === "undefined") return;
      waiting.push(run);
      // 等这次操作引起的更新都画完：在画的途中调用也没问题
      setTimeout(flush);
      setTimeout(() => {
        if (waiting.includes(run)) console.error(`窗口里没有放 <${name} />，看不到也点不了`);
      }, LATE);
    },
    /** 由窗口里的那个组件调用。value 要一直是同一个 */
    useHost(value: T) {
      const container = useRef(usePopupContainer());
      useEffect(() => {
        const window = container.current;
        const host = {
          value,
          holds: (element: Element | null) => window?.current?.contains(element) ?? false,
        };
        hosts.push(host);
        flush();
        return () => void hosts.splice(hosts.indexOf(host), 1);
      }, [value]);
    },
  };
}
