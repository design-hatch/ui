import { Ellipsis } from "lucide-react";
import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { KanbanCard, type KanbanCardProps } from "@/components/ui/kanban-card";
import { KanbanColumnHeader } from "@/components/ui/kanban-column-header";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

const FULL = {
  title: "把季度报表的导出改成后台任务，导出好以后发通知，名字再长也只显示两行",
  tags: (
    <>
      <Tag tone="brand" size="sm">
        报表
      </Tag>
      <Tag size="sm">优化</Tag>
    </>
  ),
  due: "12-28",
  attachments: 3,
  owner: { name: "张三" },
} satisfies Partial<KanbanCardProps>;

const More = ({ label, children }: { label: string; children: ReactNode }) => (
  <DropdownMenu
    align="end"
    trigger={<IconButton icon={Ellipsis} label={label} variant="outline" size="sm" />}
  >
    {children}
  </DropdownMenu>
);

const open = () => toast.success("点开了卡片");

export function KanbanCardDemo() {
  return (
    <>
      <Row label="默认">
        <KanbanCard
          {...FULL}
          onClick={open}
          actions={
            <More label="更多">
              <MenuItem onSelect={() => toast.success("点了复制")}>复制</MenuItem>
            </More>
          }
          className="w-66"
        />
        <KanbanCard {...FULL} title="过了截止时间" overdue onClick={open} className="w-66" />
        <KanbanCard title="只有标题，点不开" className="w-66" />
      </Row>
      <Row label="拖动中、占位">
        <KanbanCard {...FULL} dragging className="w-66" />
        <KanbanCard {...FULL} placeholder className="w-66" />
      </Row>
      <Row label="能拖的看板">
        <Board />
      </Row>
    </>
  );
}

const COLUMNS = [
  { id: "todo", title: "待处理", tone: "neutral" },
  { id: "doing", title: "进行中", tone: "info" },
  { id: "done", title: "已完成", tone: "success" },
] as const;
type ColumnId = (typeof COLUMNS)[number]["id"];

type Card = { id: string; column: ColumnId; title: string; owner: string; due?: string };
const CARDS: readonly Card[] = [
  { id: "1", column: "todo", title: "整理用户反馈，挑出前三项", owner: "李四", due: "12-30" },
  { id: "2", column: "todo", title: "导入模板加上说明", owner: "王五" },
  { id: "3", column: "doing", title: "报表按季度汇总", owner: "张三", due: "12-28" },
  { id: "4", column: "done", title: "修好分页跳错的问题", owner: "赵六" },
];

/** 按住移动这么远才算拖，不然是点 */
const SLOP = 4;

type Drag = { card: Card; x: number; y: number; width: number };

/**
 * 用指针事件做的小看板，说明卡片怎么接拖动。真的项目里换成拖动库，写法一样：
 * 原位的那张写 placeholder，跟着鼠标的那张写 dragging。不能拖的人用更多里的“移到某列”
 */
function Board() {
  const [cards, setCards] = useState(CARDS);
  const [drag, setDrag] = useState<Drag>();
  const [said, setSaid] = useState("");
  const board = useRef<HTMLDivElement>(null);
  /** 刚拖完的那一下不算点 */
  const dragged = useRef(false);
  /** 用菜单移走以后，焦点要跟过去 */
  const follow = useRef<string>(undefined);
  /** 关掉页面时还在拖，也要收拾干净 */
  const cleanup = useRef<() => void>(undefined);
  useEffect(() => () => cleanup.current?.(), []);

  useEffect(() => {
    if (!follow.current) return;
    const card = board.current?.querySelector(`[data-card="${follow.current}"]`);
    follow.current = undefined;
    card?.querySelector<HTMLElement>("h3 button")?.focus();
  }, [cards]);

  /** 放到 column 这一列、before 这张的前面；没有 before 就放在最后 */
  const move = (card: Card, column: ColumnId, before?: string) =>
    setCards((all) => {
      const rest = all.filter(({ id }) => id !== card.id);
      const found = rest.findIndex(({ id }) => id === before);
      const index = found < 0 ? rest.length : found;
      return [...rest.slice(0, index), { ...card, column }, ...rest.slice(index)];
    });

  const start = (event: ReactPointerEvent<HTMLElement>, card: Card) => {
    dragged.current = false;
    // 触屏上按住滑动是滚动页面，真的项目里由拖动库长按以后再拖
    if (event.button !== 0 || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const from = { x: event.clientX, y: event.clientY };
    const origin = cards;

    const onMove = ({ clientX, clientY }: PointerEvent) => {
      if (!dragged.current && Math.hypot(clientX - from.x, clientY - from.y) < SLOP) return;
      dragged.current = true;
      window.getSelection()?.empty();
      setDrag({
        card,
        x: box.left + clientX - from.x,
        y: box.top + clientY - from.y,
        width: box.width,
      });
      const column = document
        .elementFromPoint(clientX, clientY)
        ?.closest<HTMLElement>("[data-column]");
      if (!column || !board.current?.contains(column)) return;
      const next = [...column.querySelectorAll<HTMLElement>("[data-card]")].find((element) => {
        const { top, height } = element.getBoundingClientRect();
        return element.dataset["card"] !== card.id && clientY < top + height / 2;
      });
      move(card, column.dataset["column"] as ColumnId, next?.dataset["card"]);
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", onKey, true);
      setDrag(undefined);
    };
    // 松开以后的那一下点击马上就来，等它过去再算完。放到别的列里时没有这一下，也不能一直记着
    const release = () => setTimeout(() => (dragged.current = false));
    const drop = () => {
      stop();
      release();
    };
    const cancel = () => {
      stop();
      setCards(origin);
      release();
    };
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !dragged.current) return;
      key.stopPropagation();
      stop();
      setCards(origin);
      // 这时鼠标还按着
      window.addEventListener("pointerup", release, { once: true });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", onKey, true);
    cleanup.current = stop;
  };

  return (
    <div ref={board} className="grid w-full max-w-220 grid-cols-3 gap-3">
      {COLUMNS.map(({ id: column, title, tone }) => {
        const inside = cards.filter((card) => card.column === column);
        return (
          <section
            key={column}
            aria-labelledby={`board-${column}`}
            data-column={column}
            className="flex min-w-0 flex-col rounded-ui-lg bg-ui-bg-page p-2"
          >
            <KanbanColumnHeader
              id={`board-${column}`}
              title={title}
              tone={tone}
              count={inside.length}
            />
            <ul className="flex min-h-40 flex-col gap-2">
              {inside.map((card) => (
                <li key={card.id}>
                  <KanbanCard
                    data-card={card.id}
                    title={card.title}
                    owner={{ name: card.owner }}
                    due={card.due}
                    placeholder={drag?.card.id === card.id}
                    onPointerDown={(event) => start(event, card)}
                    onClickCapture={(event) => {
                      if (dragged.current) event.stopPropagation();
                    }}
                    onClick={open}
                    actions={
                      <More label={`“${card.title}”的更多操作`}>
                        {COLUMNS.filter((other) => other.id !== column).map((other) => (
                          <MenuItem
                            key={other.id}
                            onSelect={() => {
                              follow.current = card.id;
                              move(card, other.id);
                              setSaid(`已把“${card.title}”移到${other.title}`);
                            }}
                          >
                            移到{other.title}
                          </MenuItem>
                        ))}
                      </More>
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <span role="status" className="sr-only">
        {said}
      </span>
      {drag && (
        <KanbanCard
          title={drag.card.title}
          owner={{ name: drag.card.owner }}
          due={drag.card.due}
          dragging
          aria-hidden
          style={{ position: "fixed", left: drag.x, top: drag.y, width: drag.width }}
          className="pointer-events-none"
        />
      )}
    </div>
  );
}
