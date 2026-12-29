import { type Editor, useEditorState } from "@tiptap/react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { type RefObject, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx, isComposing } from "@/components/ui/lib";
import { SearchField } from "@/components/ui/search-field";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import {
  findingOf,
  type Finding,
  replaceAll,
  replaceMatch,
  setQuery,
  stepMatch,
} from "./document-find";
import { floatingWindow } from "./floating-window";

export type FindText = { query: string; replacement: string };

const countText = ({ query, matches, current }: Finding) => {
  if (!query) return "";
  return matches.length ? `${current + 1} / ${matches.length}` : "没有找到";
};

/**
 * 查找栏，浮在纸面右上角。边输边找，回车去下一处，⇧ 回车去上一处，按一次 Esc 就关。
 * 找到的由编辑器标出来，这里只管写什么、去哪一处
 */
export function FindBar({
  editor,
  text: { query, replacement },
  onTextChange,
  input,
  onReveal,
  onClose,
}: {
  editor: Editor;
  text: FindText;
  onTextChange: (text: FindText) => void;
  /** 查找的输入框，外面按 ⌘F 时停进来 */
  input: RefObject<HTMLInputElement | null>;
  /** 把停着的那一处滚到看得见的地方 */
  onReveal: () => void;
  onClose: () => void;
}) {
  const found = useEditorState({ editor, selector: ({ editor: now }) => findingOf(now.state) });
  const [first] = useState(query);
  const { view } = editor;
  const act = (run: () => void) => () => {
    run();
    // 换完了，“替换”跟着禁用，焦点先回到查找的框里
    if (findingOf(view.state).matches.length === 0) input.current?.focus();
    onReveal();
  };
  const step = (by: 1 | -1) => act(() => stepMatch(view.state, view.dispatch, by));
  const replace = act(() => replaceMatch(view.state, view.dispatch, replacement));

  // 打开时已经写着字的，马上找
  useEffect(() => {
    if (first) setQuery(editor.state, editor.view.dispatch, first);
    onReveal();
    return () => {
      if (!editor.isDestroyed) setQuery(editor.state, editor.view.dispatch, "");
    };
  }, [editor, first]);

  const none = found.matches.length === 0;
  return (
    <div
      role="search"
      aria-label="查找和替换"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      className={cx(
        "absolute top-3 right-3 z-1 flex w-95 max-w-[calc(100%-24px)] flex-col gap-2 rounded-ui-xl bg-ui-bg-raised p-2",
        floatingWindow,
      )}
    >
      {/* 这一栏很窄时，按钮换到下一行 */}
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          ref={input}
          autoFocus
          placeholder="查找"
          clearOnEscape={false}
          value={query}
          onValueChange={(next) => {
            onTextChange({ query: next, replacement });
            setQuery(view.state, view.dispatch, next);
            onReveal();
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || isComposing(event)) return;
            event.preventDefault();
            step(event.shiftKey ? -1 : 1)();
          }}
          className="flex-[1_1_160px]"
        />
        <div className="ml-auto flex items-center gap-2">
          <span
            role="status"
            className="shrink-0 font-ui-number text-ui-xs text-ui-text-secondary empty:hidden"
          >
            {countText(found)}
          </span>
          <IconButton
            icon={ChevronUp}
            label="上一个"
            shortcut="shift+enter"
            size="sm"
            disabled={none}
            focusableWhenDisabled
            onClick={step(-1)}
          />
          <IconButton
            icon={ChevronDown}
            label="下一个"
            shortcut="enter"
            size="sm"
            disabled={none}
            focusableWhenDisabled
            onClick={step(1)}
          />
          <IconButton icon={X} label="关闭" shortcut="escape" size="sm" onClick={onClose} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <TextField
          label="替换为"
          labelHidden
          placeholder="替换为"
          value={replacement}
          onValueChange={(next) => onTextChange({ query, replacement: next })}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || isComposing(event)) return;
            event.preventDefault();
            replace();
          }}
          className="min-w-0 flex-[1_1_160px]"
        />
        <Button variant="secondary" disabled={none} onClick={replace}>
          替换
        </Button>
        <Button
          variant="ghost"
          disabled={none}
          onClick={act(() => {
            const count = replaceAll(view.state, view.dispatch, replacement);
            if (count) toast.success(`已替换 ${count} 处`);
          })}
        >
          全部替换
        </Button>
      </div>
    </div>
  );
}
