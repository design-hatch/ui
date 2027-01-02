import { Check, Inbox, Plus, SearchX, Trash2, Undo2 } from "lucide-react";
import { memo, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isComposing } from "@ui/base-web/composing";
import { Card } from "@ui/desktop/card";
import { Checkbox } from "@ui/desktop/checkbox";
import { ContextMenu } from "@ui/desktop/context-menu";
import { MenuItem } from "@ui/desktop/dropdown-menu";
import { PageState } from "@ui/desktop/page-state";
import { cx } from "@ui/desktop/lib";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { TextField } from "@ui/desktop/text-field";
import { onlyOnRow } from "./only-on-row";
import { dateText, leftText, type Todo } from "./todos";
import { useWindowParts } from "./window-parts";

export type TodayProps = {
  todos: readonly Todo[];
  /** 搜索框里写的 */
  query?: string;
  now: string;
  /** 加一件，返回它的 id，出现以后滚到看得见的地方。晚一点才写进 todos 也行 */
  onAdd: (text: string) => string;
  onDoneChange: (id: string, done: boolean) => void;
  onRemove: (id: string) => void;
};

// 滚动区自己也有 data-id
const ROW = "li[data-id]";

/** 今天：中间一列，不宽于 640。写一件事按回车加进去，做完的打勾，留在原处 */
export function Today({ todos, query = "", now, onAdd, onDoneChange, onRemove }: TodayProps) {
  /** 刚加的，还没滚过去 */
  const added = useRef<string>(undefined);
  /** 点右键的是哪一件 */
  const [target, setTarget] = useState<string>();
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const { notice } = useWindowParts();
  const word = query.trim().toLowerCase();
  const shown = word ? todos.filter((todo) => todo.text.toLowerCase().includes(word)) : todos;
  const chosen = todos.find(({ id }) => id === target);

  const rowOf = (id: string | undefined) =>
    [...(list.current?.children ?? [])].find(
      (row): row is HTMLElement => row instanceof HTMLElement && row.dataset.id === id,
    );
  useLayoutEffect(() => {
    const row = added.current && rowOf(added.current);
    if (!row) return;
    added.current = undefined;
    row.scrollIntoView({ block: "nearest" });
  });

  // 勾一件时只重画那一行
  const latest = useRef(onDoneChange);
  useEffect(() => {
    latest.current = onDoneChange;
  });
  const [change] = useState(() => (id: string, done: boolean) => latest.current(id, done));

  const remove = (id: string) => {
    const row = rowOf(id);
    const near = row?.nextElementSibling ?? row?.previousElementSibling;
    onRemove(id);
    // 菜单收起时先把焦点还给这一行，这一行没了，停到接上来的那一行
    setTimeout(() => {
      if (document.activeElement !== document.body) return;
      (near?.querySelector<HTMLElement>("[role=checkbox]") ?? field.current)?.focus();
    }, 200);
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <ScrollArea className="min-h-0 flex-1" focusable={false}>
        <div className="mx-auto flex w-full max-w-161 flex-col gap-4 px-0.5 pt-8 pb-3">
          <div className="flex flex-col gap-1 px-1">
            <h1 className="text-ui-3xl leading-ui-tight font-ui-bold">今天</h1>
            <p aria-live="polite" className="text-ui-sm text-ui-text-secondary">
              {dateText(now)}，{leftText(todos)}
            </p>
          </div>
          {notice}
          <AddField
            ref={field}
            onAdd={(text) => {
              added.current = onAdd(text);
            }}
          />
          <div
            onContextMenuCapture={(event) => {
              const row = (event.target as Element).closest<HTMLElement>(ROW);
              if (row) setTarget(row.dataset.id);
              onlyOnRow(ROW)(event);
            }}
          >
            <ContextMenu
              menu={
                chosen && (
                  <>
                    <MenuItem
                      icon={chosen.done ? Undo2 : Check}
                      onSelect={() => onDoneChange(chosen.id, !chosen.done)}
                    >
                      {chosen.done ? "标为没做完" : "标为做完"}
                    </MenuItem>
                    <MenuItem icon={Trash2} danger onSelect={() => remove(chosen.id)}>
                      删除
                    </MenuItem>
                  </>
                )
              }
            >
              <Card className="overflow-clip" classNames={{ content: "gap-0 p-0" }}>
                {shown.length ? (
                  <ul ref={list} aria-label="今天的事" className="flex flex-col py-1">
                    {shown.map((todo) => (
                      <TodoRow key={todo.id} todo={todo} onDoneChange={change} />
                    ))}
                  </ul>
                ) : (
                  <PageState
                    icon={word ? SearchX : Inbox}
                    title={word ? `没有找到“${query.trim()}”` : "今天还没有安排"}
                    message={word ? "换个词试试。" : "想到什么就写在上面，按回车加进来。"}
                    announce
                  />
                )}
              </Card>
            </ContextMenu>
          </div>
        </div>
      </ScrollArea>
    </main>
  );
}

/** 写的字留在这里，打字时不重画下面的列表 */
function AddField({
  ref,
  onAdd,
}: {
  ref: RefObject<HTMLInputElement | null>;
  onAdd: (text: string) => void;
}) {
  const [text, setText] = useState("");
  return (
    <TextField
      ref={ref}
      label="添加一件事"
      hideLabel
      size="lg"
      icon={Plus}
      placeholder="添加一件事，按回车确认"
      value={text}
      onValueChange={setText}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || isComposing(event) || event.repeat) return;
        event.preventDefault();
        if (!text.trim()) return;
        onAdd(text.trim());
        setText("");
      }}
    />
  );
}

const TodoRow = memo(function TodoRow({
  todo: { id, text, done },
  onDoneChange,
}: {
  todo: Todo;
  onDoneChange: (id: string, done: boolean) => void;
}) {
  return (
    <li data-id={id}>
      <Checkbox
        checked={done}
        onCheckedChange={(next) => onDoneChange(id, next)}
        className="w-full px-4 py-[calc((44px-1lh)/2)]"
      >
        <span className={cx(done && "text-ui-text-tertiary")}>{text}</span>
      </Checkbox>
    </li>
  );
});
