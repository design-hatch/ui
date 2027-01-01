"use client";

import { Pencil } from "lucide-react";
import {
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useRender } from "@base-ui/react/use-render";
import { Avatar } from "@/components/ui/avatar";
import { cx, focusOuter, isComposing } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";
import { TextField } from "@/components/ui/text-field";

// 表格里常用的格子，写在 TableColumn 的 render 里。状态用 StatusDot，标签用 sm 的 Tag，开关用 sm 的 Switch

const Description = ({ children }: { children: ReactNode }) => (
  <span className="block truncate text-ui-xs text-ui-text-secondary">{children}</span>
);

export type NameCellProps = {
  children: string;
  description?: ReactNode;
  /** 能点进详情时传路由的链接，例如 <Link to="/items/1" /> */
  render?: ReactElement;
};

/** 第一列的名称。能点进详情时，render 传路由的链接，例如 <Link to="/items/1" /> */
export function NameCell({ children, description, render }: NameCellProps) {
  const name = useRender({
    defaultTagName: "span",
    render,
    props: {
      children,
      title: children,
      className: cx(
        "block w-fit max-w-full truncate font-medium",
        render &&
          cx(
            "rounded-ui-xs transition-colors duration-ui-fast hover:text-ui-brand-text",
            focusOuter,
          ),
      ),
    },
  });
  return (
    <>
      {name}
      {description && <Description>{description}</Description>}
    </>
  );
}

/** 数字：格式由页面定好再传，例如 12,800.00。列要写 align: "right" */
export const NumberCell = ({ children }: { children: string }) => (
  <span className="truncate font-ui-number tabular-nums">{children}</span>
);

/** 时间：写成 2026-12-23 14:30 */
export const DateCell = ({ children }: { children: string }) => (
  <span className="truncate font-ui-number text-ui-text-secondary tabular-nums">{children}</span>
);

export type PersonCellProps = {
  name: string;
  description?: string;
  src?: string;
};

export const PersonCell = ({ name, description, src }: PersonCellProps) => (
  <span className="flex items-center gap-2">
    <Avatar name={name} src={src} size="sm" />
    <span className="min-w-0">
      <span className="block truncate">{name}</span>
      {description && <Description>{description}</Description>}
    </span>
  </span>
);

/** 最后一列的操作：最多露出两个 <Button variant="ghost" size="sm" flush>，其余收进更多 */
export const ActionsCell = ({ children }: { children: ReactNode }) => (
  <span className="flex items-center gap-3">{children}</span>
);

export type EditCellProps = {
  /** 输入框里的原文，例如 12800 */
  value: string;
  /** 读屏念的是哪一格，例如“季度经营报表的金额” */
  label: string;
  /** 平时怎么写，例如 <NumberCell>12,800.00</NumberCell>。不传就写 value */
  children?: ReactNode;
  /**
   * 改了才触发。返回 Promise 时，等它完成再退出，中间不能改。
   * 没存成时返回 false 或者抛出错误，输入框标成出错、留着让人再改，原因由页面用轻提示说明
   */
  onSave: (value: string) => void | boolean | Promise<void | boolean>;
  /** 和列的 align 一致 */
  align?: "left" | "right";
  /** 触屏上弹出哪种键盘，金额用 decimal */
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  disabled?: boolean;
};

/** 点一下就能改的格子：回车或点到别处保存，Esc 取消。悬停在这一行上时露出框和铅笔，触屏上一直露着 */
export function EditCell({
  value,
  label,
  children,
  onSave,
  align = "left",
  inputMode,
  disabled = false,
}: EditCellProps) {
  /** 正在改的内容，没在改时是 undefined */
  const [draft, setDraft] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const editing = draft !== undefined;

  /** 用键盘退出的，焦点回到这一格；点到别处的不抢 */
  const back = useRef(false);
  useLayoutEffect(() => {
    if (editing) input.current?.select();
    else if (back.current) button.current?.focus();
    back.current = false;
  }, [editing]);

  const leave = () => {
    setDraft(undefined);
    setFailed(false);
  };
  const save = async (byKey: boolean) => {
    if (draft === undefined || saving) return;
    if (draft !== value) {
      let ok = false;
      try {
        const result = onSave(draft);
        if (result instanceof Promise) setSaving(true);
        ok = (await result) !== false;
      } catch {
        // 原因由页面说明，这里只管留在输入框里
      }
      setSaving(false);
      if (!ok) {
        setFailed(true);
        return;
      }
    }
    // 保存时人已经走开的，不把焦点拉回来
    back.current = byKey && document.activeElement === input.current;
    leave();
  };

  const content = children ?? <span className="truncate">{value}</span>;
  // 框往两边各伸出 8，里面的文字和别的行对齐，出现框时也不会动
  const box = "-mx-2 w-[calc(100%+--spacing(4))]";
  if (disabled) return content;
  if (editing)
    return (
      <span className="block w-full">
        <TextField
          ref={input}
          size="sm"
          autoFocus
          aria-label={label}
          aria-busy={saving || undefined}
          inputMode={inputMode}
          value={draft}
          error={failed}
          readOnly={saving}
          suffix={saving && <Spinner size={16} tone="neutral" />}
          onValueChange={(next) => {
            setDraft(next);
            setFailed(false);
          }}
          onKeyDown={(event) => {
            if (isComposing(event)) return;
            if (event.key === "Enter") {
              event.preventDefault();
              void save(true);
            } else if (event.key === "Escape") {
              // 只取消这一格，外面的对话框不跟着关
              event.stopPropagation();
              if (saving) return;
              back.current = true;
              leave();
            }
          }}
          onBlur={() => {
            // 切到别的窗口再回来，还在改
            if (document.activeElement !== input.current) void save(false);
          }}
          className={cx(box, align === "right" && "[&_input]:text-right")}
        />
      </span>
    );
  return (
    <span className="block w-full">
      <button
        ref={button}
        type="button"
        onClick={() => setDraft(value)}
        className={cx(
          box,
          "group/edit relative flex h-6 items-center gap-2 rounded-ui-md px-2 text-left",
          align === "right" && "flex-row-reverse text-right",
          "group-hover/row:bg-ui-bg-surface group-hover/row:inset-ring group-hover/row:inset-ring-ui-border-default pointer-coarse:bg-ui-bg-surface pointer-coarse:inset-ring pointer-coarse:inset-ring-ui-border-default",
          "hover:inset-ring-ui-brand-border focus-visible:bg-ui-bg-surface",
          "forced-colors:not-focus-visible:-outline-offset-1 forced-colors:not-focus-visible:group-hover/row:outline forced-colors:not-focus-visible:pointer-coarse:outline",
          focusOuter,
        )}
      >
        <span className={cx("flex min-w-0 flex-1", align === "right" && "justify-end")}>
          {content}
        </span>
        <span className="sr-only">，修改{label}</span>
        <Pencil
          size={12}
          className="invisible shrink-0 text-ui-text-tertiary group-hover/row:visible group-focus-visible/edit:visible pointer-coarse:visible"
        />
      </button>
    </span>
  );
}

export type DetailFieldsProps = {
  items: readonly { label: string; value: ReactNode }[];
};

/** 展开一行后的几个字段，放在 Table 的 expansion.render 里 */
export const DetailFields = ({ items }: DetailFieldsProps) => (
  <dl className="flex flex-wrap gap-x-12 gap-y-4">
    {items.map(({ label, value }) => (
      <div key={label} className="flex min-w-0 flex-col gap-0.5">
        <dt className="text-ui-xs text-ui-text-secondary">{label}</dt>
        <dd className="text-ui-md text-ui-text-primary">{value}</dd>
      </div>
    ))}
  </dl>
);
