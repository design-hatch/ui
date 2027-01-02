"use client";

import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { json } from "@codemirror/lang-json";
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import {
  Annotation,
  Compartment,
  EditorState,
  type Extension,
  RangeSet,
  StateEffect,
  StateField,
  type Text,
  Transaction,
} from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  GutterMarker,
  gutterLineClass,
  highlightActiveLine,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { Check, Code, Copy } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { editorFrame, EditorLine, EditorNotice } from "../parts/editor-frame.tsx";
import { FieldProxy } from "../parts/field-proxy.tsx";
import { useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { IconButton } from "../basic/icon-button.tsx";
import { type CodeError, findJsonError, formatJson } from "../parts/json-text.ts";
import { cx, mergeClasses } from "../common/lib.ts";
import { Tag } from "../display/tag.tsx";

export type CodeEditorProps = {
  value: string;
  /** 只读时不用传 */
  onValueChange?: (value: string) => void;
  /** 写在标题行，例如 config.json。没有放在表单项里时，读屏也念它 */
  fileName: string;
  /**
   * json 自己会着色、检查和格式化。别的语言传 CodeMirror 的扩展，例如 yaml()，写在组件外面，不要每次重新生成；
   * 只是文字的传 []
   */
  language?: "json" | Extension;
  /** 格式化：返回排好的内容，做不到时抛出错误。json 不用传，别的语言不传就没有这个按钮 */
  format?: (value: string) => string | Promise<string>;
  /** 另外查出来的错误，例如接口返回的。json 的语法错误自己会查 */
  errors?: readonly CodeError[];
  /** 只把外框标红。放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** 代码区跟着内容长高，到这么高以后在里面滚动 */
  maxHeight?: number;
  formatLabel?: string;
  /** 只读时标题旁边的标签 */
  readOnlyLabel?: string;
  name?: string;
  /** 只用来排布 */
  className?: string;
};

/** 停下来这么久才报错：打到一半时本来就是不完整的。改对了马上消失 */
const PAUSE = 500;
/** 复制好以后，图标换成勾停这么久 */
const DONE = 2000;
/** 按 Esc 后这么久以内，再按 Tab 就是离开。和 CodeMirror 自己的一致 */
const LEAVING = 2000;

/** 拼音选完字以后，编辑器自己还要收一次尾，等它做完 */
const COMPOSED = 50;

const NO_ERRORS: readonly CodeError[] = [];

/**
 * 代码编辑 CodeEditor：配置、脚本和请求示例用。Tab 是缩进，先按 Esc 再按 Tab 离开编辑区。
 * 出错的行标红，原因写在下面；只读时留着复制按钮
 */
export function CodeEditor({
  value,
  onValueChange,
  fileName,
  language = "json",
  format,
  errors = NO_ERRORS,
  error,
  disabled: own,
  readOnly = false,
  maxHeight = 400,
  formatLabel = "格式化",
  readOnlyLabel = "只读",
  name,
  className,
}: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const disabled = useDisabled(own);
  const editable = !disabled && !readOnly;
  const isJson = language === "json";

  const problem = useJsonProblem(value, isJson, view);
  const [failed, setFailed] = useState<CodeError>();
  const [busy, setBusy] = useState(false);
  const found = [...errors, problem.found, failed].filter((item) => item !== undefined);
  const invalid = useFieldError(error) || found.length > 0;
  const lines = found.flatMap(({ line }) => (line === undefined ? [] : [line])).join();
  const mark = markLines.of(lines ? lines.split(",").map(Number) : []);

  const change = useRef(onValueChange);
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  useLayoutEffect(() => {
    change.current = onValueChange;
  });

  useLayoutEffect(() => {
    if (!host.current) return;
    const created = new EditorView({
      parent: host.current,
      extensions: [
        BASE,
        languageSlot.of([]),
        settingsSlot.of([]),
        EditorView.updateListener.of(({ docChanged, state, transactions }) => {
          if (!docChanged || transactions.some((item) => item.annotation(fromOutside))) return;
          setFailed(undefined);
          change.current?.(state.doc.toString());
          // 外面没有接受这次改动时，也要画一遍，把内容改回去
          redraw();
        }),
        // 拼音选字的时候不能动内容，选完再看外面接受了没有
        EditorView.domEventObservers({ compositionend: () => void setTimeout(redraw, COMPOSED) }),
      ],
    });
    view.current = created;
    return () => {
      view.current = null;
      created.destroy();
    };
  }, []);

  // 外面改了内容就跟上。自己打的字传出去再传回来是一样的，不动，光标也就不会跳
  useLayoutEffect(() => {
    const editor = view.current;
    if (!editor || editor.composing) return;
    const changed = replaceText(editor, value, [
      fromOutside.of(true),
      Transaction.addToHistory.of(false),
    ]);
    if (!changed) return;
    setFailed(undefined);
    editor.dispatch({ effects: mark });
  });

  useLayoutEffect(() => {
    view.current?.dispatch({ effects: languageSlot.reconfigure(isJson ? json() : language) });
  }, [isJson, language]);

  // 打字时标红的行自己跟着走，所以只在查出新的结果时重标，不然会按旧的行号标到别的行上
  useLayoutEffect(() => {
    view.current?.dispatch({ effects: mark });
  }, [lines, problem.found]);

  const runFormat = async () => {
    const editor = view.current;
    if (!editor || busy) return;
    const before = editor.state.doc.toString();
    if (isJson && !format) {
      const wrong = findJsonError(before);
      if (wrong) {
        problem.show(wrong);
        goToLine(editor, wrong.line);
        return;
      }
    }
    try {
      const result = (format ?? formatJson)(before);
      if (result instanceof Promise) setBusy(true);
      const after = await result;
      // 等的时候又改过、变成不能改了，或者已经关掉了，就不换
      const { doc, readOnly: locked } = editor.state;
      if (view.current === editor && !locked && doc.toString() === before)
        replaceText(editor, after);
    } catch {
      setFailed({ message: "没能格式化，检查内容有没有写错" });
    } finally {
      setBusy(false);
    }
  };

  const id = useId();
  const reasons = found.map((_, index) => `${id}-${index}`).join(" ");
  return (
    <div className={mergeClasses(editorFrame({ error: invalid, disabled }), className)}>
      <div className="flex h-10 shrink-0 items-center gap-2 pr-2 pl-3">
        <Code
          size={16}
          className={cx("shrink-0", disabled ? "text-ui-text-disabled" : "text-ui-text-secondary")}
        />
        <span className="min-w-0 truncate font-ui-mono text-ui-sm font-ui-medium">{fileName}</span>
        {readOnly && <Tag size="sm">{readOnlyLabel}</Tag>}
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {!readOnly && (isJson || format) && (
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              loading={busy}
              onClick={() => void runFormat()}
            >
              {formatLabel}
            </Button>
          )}
          <CopyButton view={view} disabled={disabled} />
        </span>
      </div>
      <EditorLine />
      <FieldProxy
        value={value}
        name={name}
        disabled={disabled}
        onFocus={() => view.current?.focus()}
      >
        {({ "aria-labelledby": title, "aria-describedby": describedBy }) => (
          <Settings
            view={view}
            editable={editable}
            disabled={disabled}
            readOnly={readOnly}
            invalid={invalid}
            label={title ? undefined : fileName}
            labelledBy={title}
            describedBy={
              [describedBy, reasons, editable && `${id}-keys`].filter(Boolean).join(" ") ||
              undefined
            }
          />
        )}
      </FieldProxy>
      <div ref={host} style={{ maxHeight }} className="bg-inherit" />
      <span id={`${id}-keys`} className="sr-only">
        按 Tab 缩进。先按 Esc 再按 Tab，离开编辑区
      </span>
      <div aria-live="polite" className="shrink-0">
        {found.map(({ message }, index) => (
          <EditorNotice key={`${index}-${message}`} tone="error" id={`${id}-${index}`}>
            {message}
          </EditorNotice>
        ))}
      </div>
    </div>
  );
}

type SettingsProps = {
  view: { readonly current: EditorView | null };
  editable: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  label: string | undefined;
  labelledBy: string | undefined;
  describedBy: string | undefined;
};

/** 能不能改、读屏念什么。这些要写到 CodeMirror 自己的元素上，所以画不出东西 */
function Settings({
  view,
  editable,
  disabled,
  readOnly,
  invalid,
  label,
  labelledBy,
  describedBy,
}: SettingsProps) {
  useEffect(() => {
    const attributes = {
      "aria-label": label,
      "aria-labelledby": labelledBy,
      "aria-describedby": describedBy,
      "aria-invalid": invalid && "true",
      "aria-readonly": readOnly && "true",
      "aria-disabled": disabled && "true",
      // 只读的也能停到，才能用键盘滚动、选中和复制
      tabindex: readOnly && !disabled && "0",
    };
    view.current?.dispatch({
      effects: settingsSlot.reconfigure([
        EditorState.readOnly.of(!editable),
        EditorView.editable.of(editable),
        EditorView.contentAttributes.of(
          Object.fromEntries(
            Object.entries(attributes).filter((entry): entry is [string, string] => !!entry[1]),
          ),
        ),
        editable ? [highlightActiveLine(), escapeFirst()] : [],
        disabled ? [] : syntaxHighlighting(COLORS),
      ]),
    });
  }, [view, editable, disabled, readOnly, invalid, label, labelledBy, describedBy]);
  return null;
}

type CopyButtonProps = {
  view: { readonly current: EditorView | null };
  disabled: boolean;
};

function CopyButton({ view, disabled }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), DONE);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    const editor = view.current;
    if (!editor) return;
    const { doc } = editor.state;
    try {
      await navigator.clipboard.writeText(doc.toString());
      setCopied(true);
    } catch {
      // 浏览器不让写剪贴板时，把代码选中，按一下快捷键就能复制
      editor.dispatch({ selection: { anchor: 0, head: doc.length } });
      editor.focus();
    }
  };
  return (
    <>
      <IconButton
        icon={copied ? Check : Copy}
        label="复制"
        size="sm"
        disabled={disabled}
        onClick={() => void copy()}
      />
      <span role="status" className="sr-only">
        {copied && "已复制"}
      </span>
    </>
  );
}

/** JSON 的语法错误：正在打字时，停下来再报 */
function useJsonProblem(
  value: string,
  isJson: boolean,
  view: { readonly current: EditorView | null },
) {
  const [found, setFound] = useState<CodeError>();
  useEffect(() => {
    const next = isJson ? findJsonError(value) : undefined;
    if (!next || !view.current?.hasFocus) {
      setFound(next);
      return;
    }
    const timer = setTimeout(() => setFound(next), PAUSE);
    return () => clearTimeout(timer);
  }, [value, isJson, view]);
  return { found, show: setFound };
}

const languageSlot = new Compartment();
const settingsSlot = new Compartment();

/** 这次改动是外面传进来的，不用再传出去 */
const fromOutside = Annotation.define<boolean>();

/** 只换不一样的那一段，光标和滚动的位置才留得住。本来就一样时返回 false */
function replaceText(editor: EditorView, text: string, annotations: Annotation<unknown>[] = []) {
  const now = editor.state.doc.toString();
  // 编辑器里的换行只有 \n
  const next = text.replace(/\r\n?/g, "\n");
  if (now === next) return false;
  const shorter = Math.min(now.length, next.length);
  let from = 0;
  while (from < shorter && now[from] === next[from]) from += 1;
  let tail = 0;
  while (tail < shorter - from && now.at(-1 - tail) === next.at(-1 - tail)) tail += 1;
  editor.dispatch({
    changes: { from, to: now.length - tail, insert: next.slice(from, next.length - tail) },
    annotations,
  });
  return true;
}

function goToLine(editor: EditorView, line = 1) {
  const { to } = editor.state.doc.line(Math.min(line, editor.state.doc.lines));
  editor.dispatch({ selection: { anchor: to }, scrollIntoView: true });
  editor.focus();
}

/**
 * 按一次 Esc 是准备用 Tab 离开，这一下不传出去，不然外面的对话框会跟着关；
 * 紧接着再按一次，才轮到对话框
 */
function escapeFirst() {
  let until = 0;
  return EditorView.domEventHandlers({
    keydown(event) {
      if (event.key !== "Escape") {
        until = 0;
        return;
      }
      if (event.isComposing || event.timeStamp < until) return;
      event.stopPropagation();
      until = event.timeStamp + LEAVING;
    },
  });
}

const markLines = StateEffect.define<readonly number[]>();
const wrongLine = Decoration.line({ class: "cm-wrongLine" });
const wrongNumber = new (class extends GutterMarker {
  override elementClass = "cm-wrongLine";
})();

type Marks = { lines: DecorationSet; numbers: RangeSet<GutterMarker> };

function marksAt(doc: Text, lines: readonly number[]): Marks {
  const starts = [...new Set(lines)]
    .filter((line) => line >= 1 && line <= doc.lines)
    .sort((one, other) => one - other)
    .map((line) => doc.line(line).from);
  return {
    lines: Decoration.set(starts.map((from) => wrongLine.range(from))),
    numbers: RangeSet.of(starts.map((from) => wrongNumber.range(from))),
  };
}

/** 标红的行，连同它的行号 */
const wrongLines = StateField.define<Marks>({
  create: () => ({ lines: Decoration.none, numbers: RangeSet.empty }),
  update(marks, { changes, docChanged, effects, state }) {
    for (const effect of effects) if (effect.is(markLines)) return marksAt(state.doc, effect.value);
    return docChanged
      ? { lines: marks.lines.map(changes), numbers: marks.numbers.map(changes) }
      : marks;
  },
  provide: (field) => [
    EditorView.decorations.from(field, ({ lines }) => lines),
    gutterLineClass.from(field, ({ numbers }) => numbers),
  ],
});

// CodeMirror 自己会插样式，比类名优先，所以这里的样子写成主题变量，深色时变量会跟着换
const THEME = EditorView.theme({
  "&": { maxHeight: "inherit", backgroundColor: "inherit", fontSize: "var(--text-ui-sm)" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    overflow: "auto",
    backgroundColor: "inherit",
    fontFamily: "var(--font-ui-mono)",
    lineHeight: "22px",
  },
  ".cm-content": { padding: "8px 0", caretColor: "var(--color-ui-text-primary)" },
  ".cm-line": { padding: "0 12px 0 0" },
  ".cm-gutters": {
    border: "none",
    backgroundColor: "inherit",
    color: "var(--color-ui-text-tertiary)",
    fontSize: "var(--text-ui-xs)",
  },
  ".cm-lineNumbers .cm-gutterElement": { minWidth: "40px", padding: "0 12px 0 0" },
  ".cm-activeLine": { backgroundColor: "transparent" },
  "&.cm-focused .cm-activeLine": { backgroundColor: "var(--color-ui-bg-hover)" },
  "&.cm-focused .cm-matchingBracket": { backgroundColor: "var(--color-ui-bg-pressed)" },
  "&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "var(--color-ui-error-muted)" },
  ".cm-wrongLine, &.cm-focused .cm-wrongLine": {
    backgroundColor: "var(--color-ui-error-muted)",
  },
  // 高对比度下没有底色，画波浪线才看得出是哪一行
  "@media (forced-colors: active)": {
    ".cm-wrongLine": { textDecoration: "underline wavy", textUnderlineOffset: "3px" },
  },
});

const COLORS = HighlightStyle.define([
  { tag: [tags.propertyName, tags.keyword], color: "var(--color-ui-brand-text)" },
  { tag: tags.string, color: "var(--color-ui-success-text)" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--color-ui-warning-text)" },
  { tag: tags.comment, color: "var(--color-ui-text-tertiary)" },
]);

const BASE: Extension = [
  lineNumbers(),
  history(),
  indentOnInput(),
  bracketMatching(),
  wrongLines,
  THEME,
  keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
];
