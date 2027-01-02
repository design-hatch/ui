"use client";

import type { ReactNode } from "react";
import { cx } from "../common/lib.ts";
import { Spinner } from "../feedback/spinner.tsx";
import { StatusIcon } from "../feedback/status-icon.tsx";

/**
 * 富文本和代码编辑共用的外框，和输入框一个样子。描边画在最上面一层：标红的行、横着滚动的内容都是通栏的，
 * 不然会把它挡住。只有光标在编辑区里时才描焦点，用工具栏时描的是按钮
 */
export const editorFrame = ({ error, disabled }: { error: boolean; disabled: boolean }) =>
  cx(
    "relative ground-ui-surface flex min-w-0 flex-col overflow-hidden rounded-ui-md",
    disabled
      ? "bg-ui-bg-disabled text-ui-text-disabled forced-colors:border"
      : cx(
          "bg-ui-bg-surface text-ui-text-primary",
          "after:pointer-events-none after:absolute after:inset-0 after:z-1 after:rounded-[inherit] after:inset-ring after:transition-[box-shadow] after:duration-ui-fast forced-colors:after:border",
          error
            ? "after:inset-ring-ui-error-solid"
            : "after:inset-ring-ui-border-default hover:after:inset-ring-ui-brand-border",
          "has-[[role=textbox]:focus-visible]:after:inset-ring-2 has-[[role=textbox]:focus-visible]:after:inset-ring-ui-border-focus! forced-colors:has-[[role=textbox]:focus-visible]:after:border-2",
        ),
  );

/** 工具栏、标题行和下面内容之间的线 */
export const EditorLine = () => (
  <div className="h-px shrink-0 bg-ui-border-subtle forced-colors:bg-[CanvasText]" />
);

export type EditorNoticeProps = {
  tone: "error" | "loading";
  id?: string;
  /** sm 的文字按钮，例如“重试” */
  actions?: ReactNode;
  children: ReactNode;
};

/** 编辑区下面的一行：哪里写错了，图片传到哪里了 */
export function EditorNotice({ tone, id, actions, children }: EditorNoticeProps) {
  const error = tone === "error";
  return (
    <div
      className={cx(
        "flex items-center gap-2 px-3 py-2 text-ui-xs forced-colors:border-t",
        error ? "bg-ui-error-subtle text-ui-error-text" : "bg-ui-bg-page text-ui-text-secondary",
      )}
    >
      {error ? <StatusIcon tone="error" size={16} /> : <Spinner size={16} tone="neutral" />}
      <p id={id} className="min-w-0 flex-1 break-words">
        {children}
      </p>
      {actions}
    </div>
  );
}
