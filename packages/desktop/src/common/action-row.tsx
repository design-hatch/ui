"use client";

import type { ReactNode } from "react";
import { ActionPlace } from "../parts/action-place.ts";
import { mergeClasses } from "./lib.ts";
import { usePlatform } from "./platform.tsx";

export type ActionRowProps = {
  /** 主要按钮，写清动作，例如“保存” */
  primary?: ReactNode;
  /** 放弃这次操作，一般是“取消” */
  cancel?: ReactNode;
  /** 第三种选择，例如“不保存”。macOS 单独放在最左边 */
  other?: ReactNode;
  className?: string;
};

/**
 * 一排按钮，先后按平台的习惯：macOS 主要按钮在最右，Windows 主要按钮在左、取消在最右。
 * 换的是真的顺序，不是只换样子：Tab 走过去的先后也跟着变
 */
export function ActionRow({ primary, cancel, other, className }: ActionRowProps) {
  const mac = usePlatform() === "mac";
  const third = other && <ActionPlace value="other">{other}</ActionPlace>;
  return (
    <div className={mergeClasses("flex flex-wrap items-center justify-end gap-2", className)}>
      {mac ? (
        <>
          {third && <div className="mr-auto flex">{third}</div>}
          {cancel}
          {primary}
        </>
      ) : (
        <>
          {primary}
          {third}
          {cancel}
        </>
      )}
    </div>
  );
}
