import { Check, Plus, Trash2, Undo2 } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { ContextMenu } from "@/components/ui/context-menu";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { cx, isComposing } from "@/components/ui/lib";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { TextField } from "@/components/ui/text-field";
import { dateText, leftText, type Todo } from "./todos";

export type TodayProps = {
  todos: readonly Todo[];
  /** 搜索框里写的 */
  query?: string;
  now: string;
  /** 加一件，返回它的 id，用来滚到看得见的地方 */
  onAdd: (text: string) => string;
  onDoneChange: (id: string, done: boolean) => void;
  onRemove: (id: string) => void;
};

/** 今天：中间一列，不宽于 640。写一件事按回车加进去，做完的打勾，留在原处 */
export function Today({ todos, query = "", now, onAdd, onDoneChange, onRemove }: TodayProps) {
  const [text, setText] = useState("");
  const [added, setAdded] = useState<string>();
  const [target, setTarget] = useState<string>();
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const word = query.trim().toLowerCase();
  const shown = word ? todos.filter((todo) => todo.text.toLowerCase().includes(word)) : todos;
  const chosen = todos.find(({ id }) => id === target);

  const rowOf = (id: string | undefined) =>
    [...(list.current?.children ?? [])].find(
      (row): row is HTMLElement => row instanceof HTMLElement && row.dataset.id === id,
    );
  useLayoutEffect(() => {
    if (added) rowOf(added)?.scrollIntoView({ block: "nearest" });
  }, [added]);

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
            <h1 className="text-ui-3xl leading-ui-tight font-bold">今天</h1>
            <p aria-live="polite" className="text-ui-sm text-ui-text-secondary">
              {dateText(now)}，{leftText(todos)}
            </p>
          </div>
          <TextField
            ref={field}
            label="添加一件事"
            labelHidden
            size="lg"
            on="page"
            icon={Plus}
            placeholder="添加一件事，按回车确认"
            value={text}
            onChange={({ target: { value } }) => setText(value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || isComposing(event) || event.repeat) return;
              event.preventDefault();
              if (!text.trim()) return;
              setAdded(onAdd(text.trim()));
              setText("");
            }}
          />
          <ContextMenu
            disabled={shown.length === 0}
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
            <div className="overflow-clip rounded-ui-xl bg-ui-bg-surface shadow-ui-sm forced-colors:outline">
              {shown.length ? (
                <ul ref={list} aria-label="今天的事" className="flex flex-col py-1">
                  {shown.map(({ id, text: name, done }) => (
                    <li key={id} data-id={id} onContextMenuCapture={() => setTarget(id)}>
                      <Checkbox
                        checked={done}
                        onCheckedChange={(next) => onDoneChange(id, next)}
                        className="w-full px-4 py-[calc((44px-1lh)/2)]"
                      >
                        <span className={cx(done && "text-ui-text-tertiary")}>{name}</span>
                      </Checkbox>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  type={word ? "no-result" : "empty"}
                  title={word ? `没有找到“${query.trim()}”` : "今天还没有安排"}
                  description={word ? "换个词试试。" : "想到什么就写在上面，按回车加进来。"}
                  announce
                />
              )}
            </div>
          </ContextMenu>
        </div>
      </ScrollArea>
    </main>
  );
}
