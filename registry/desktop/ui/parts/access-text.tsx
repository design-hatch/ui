"use client";

import { createContext, useContext } from "react";
import { splitAccessKey } from "@/components/ui/parts/access-keys";

/** 现在要不要给访问键加下划线，由 MenuBar 提供：按了 Alt 以后才加 */
export const AccessKeysShown = createContext(false);

/** 菜单里的名称。“文件(F)”里的 F 是访问键，按 Alt 以后加下划线；没写访问键时原样显示 */
export function AccessText({ children }: { children: string }) {
  const parts = splitAccessKey(children);
  if (!useContext(AccessKeysShown) || !parts) return children;
  return (
    <>
      {parts.before}
      <span className="underline underline-offset-2">{parts.key}</span>
      {parts.after}
    </>
  );
}
