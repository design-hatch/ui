import { PanelLeft, PanelRight, Square } from "lucide-react";
import {
  Fragment,
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { useFocusKeep } from "@/components/ui/focus-return";
import { cx } from "@/components/ui/lib";
import { Splitter } from "@/components/ui/splitter";
import {
  type CommandState,
  type PaletteEntry,
  useCommandList,
  useCommands,
  usePaletteEntries,
} from "./commands";
import type { DocumentHandle } from "./document-editor";
import { toWebPage } from "./document-format";
import type { Documents, StoredDocument } from "./document-store";
import type { DocumentContent } from "./document-text";
import { bodyIn, EditorPane, type FileView, ZOOMS } from "./editor-pane";
import {
  activate,
  closeTab,
  joinPanes,
  openElsewhere,
  openIn,
  type Panes,
  reorder,
  type Side,
  splitPane,
} from "./editor-panes";
import type { FindText } from "./find-bar";
import { GAP } from "./pane-widths";
import { type Asking, SaveDialogs, SaveListDialog } from "./save-dialogs";
import { useHere } from "./use-here";
import type { Point } from "./use-pointer-drag";
import { useRemembered } from "./use-remembered";

/** 新建的从大标题写起 */
const EMPTY: DocumentContent = {
  type: "doc",
  content: [{ type: "heading", attrs: { level: 1 } }],
};
/** 左右两栏各自最窄多少 */
const NARROWEST = 240;

const isShare = (value: unknown): value is number =>
  typeof value === "number" && value > 0 && value < 1;
const isZoom = (value: unknown): value is number => (ZOOMS as readonly unknown[]).includes(value);

export type WorkspaceHandle = {
  /** 打开一份，已经开着就换过去 */
  open: (id: string) => void;
  /** 新建一份空的 */
  add: () => void;
  /** 滚到正在看的那一份的第几个标题 */
  goTo: (heading: number) => void;
  /** 要关窗口、退出了：没存好的先存好、问完，再做 then。中间取消就不做 */
  leave: (then: () => void) => void;
};

export type EditorWorkspaceProps = {
  documents: Documents;
  panes: Panes;
  onPanesChange: (next: (now: Panes) => Panes) => void;
  /** 表格、图片这些不是正文的，按 id 取 */
  views: Readonly<Record<string, FileView>>;
  /** 正在看第几个标题那一节，大纲里亮起来 */
  onHeadingChange: (heading: number) => void;
  /** 一打开就在找什么 */
  defaultFind?: FindText;
  /** 一打开就在问这一份没保存上的怎么办 */
  defaultAsking?: string;
  ref?: Ref<WorkspaceHandle>;
};

/** 编辑器窗口右边的内容：一栏，或者左右两栏，每栏有自己的标签、纸面和状态栏 */
export function EditorWorkspace({
  documents,
  panes,
  onPanesChange,
  views,
  onHeadingChange,
  defaultFind,
  defaultAsking,
  ref,
}: EditorWorkspaceProps) {
  const files = useSyncExternalStore(documents.subscribe, documents.get, documents.get);
  const find = (id: string) => files.find((file) => file.id === id);
  const [zoom, setZoom] = useRemembered("editor-zoom", 100, isZoom);
  const [asking, setAsking] = useState<(Asking & { then?: () => void }) | null>(() => {
    const document = defaultAsking === undefined ? undefined : documents.find(defaultAsking);
    const then = () => document && onPanesChange((now) => closeTab(now, 0, document.id));
    return document ? { why: "failed", document, then } : null;
  });
  /** 没存好的有好几份时一次列完。round 是第几次问 */
  const [listing, setListing] = useState<{
    round: number;
    open: boolean;
    unsaved: readonly StoredDocument[];
    then: () => void;
  } | null>(null);
  const [copied, setCopied] = useState<string>();
  /** 正在问的时候是 true */
  const busy = useRef(false);
  useLayoutEffect(() => {
    busy.current = asking !== null || !!listing?.open;
  });
  const here = useHere();
  const main = useRef<HTMLElement>(null);
  const paper = useRef<DocumentHandle>(null);
  const tabs = useRef<(HTMLElement | null)[]>([]);
  const { run } = useCommandList();
  // 一栏关光了、合并了，焦点去剩下那一栏正在看的标签上
  // 正在写的，接着在剩下那一栏里写
  const writing = useRef(false);
  const body = () => bodyIn(main.current?.querySelectorAll("[data-paper]")[panes.active]);
  const keep = useFocusKeep(main, () => (writing.current && body()) || tabs.current[panes.active]);
  /** 刚分屏、合并的，光标到新的那一栏里 */
  const arranged = useRef(false);
  const [caret, setCaret] = useState<number | "start">();
  useLayoutEffect(() => {
    if (!arranged.current) return;
    arranged.current = false;
    // 新的一栏正文还没建好，建好了自己会接过去
    body()?.focus({ preventScroll: true });
  }, [panes]);

  const { list, active } = panes;
  const split = list.length > 1;
  const current = list[active]?.current;
  const shown = current === undefined ? undefined : find(current);

  const open = (id: string, pane?: number) => onPanesChange((now) => openIn(now, id, pane));
  const add = (pane?: number) => open(documents.add(EMPTY), pane);
  useImperativeHandle(ref, () => ({
    open,
    add,
    goTo: (heading) => paper.current?.goTo(heading),
    leave: (then) =>
      void leave(
        documents.get().map(({ id }) => id),
        then,
      ),
  }));

  // 离开这一屏时，还没到时间的马上存
  useEffect(() => () => documents.flushAll(), [documents]);

  /** 换到开着它的那一栏，先让人看到问的是哪一份 */
  const show = (id: string) => {
    const at = panes.list.findIndex(({ tabs }) => tabs.includes(id));
    open(id, at < 0 ? undefined : at);
  };
  /** 正在等着保存、存好就关的 */
  const leaving = useRef(new Set<string>());
  /** 要关掉这几份：存得上的先存好，没存上的、没起过名的问完，都有了着落才做 then。中间取消就什么都不关 */
  const leave = async (ids: readonly string[], then: () => void) => {
    const key = ids.join(" ");
    if (leaving.current.has(key)) return;
    if (ids.some(documents.isSaving)) {
      leaving.current.add(key);
      await documents.settle(ids);
      leaving.current.delete(key);
      if (!here.current) return;
    }
    const unsaved = documents.unsaved(ids);
    const [first] = unsaved;
    if (!first) return then();
    // 等的时候已经在问别的了，不去换掉它：这几份留着，标签上看得到没保存
    if (busy.current) return;
    if (unsaved.length > 1)
      return setListing({ round: (listing?.round ?? 0) + 1, open: true, unsaved, then });
    show(first.id);
    setAsking({ why: first.state === "failed" ? "failed" : "unnamed", document: first, then });
  };
  /** 关一栏里的几个标签。别的栏还开着的不用问 */
  const close = (pane: number, ids: readonly string[]) => {
    const gone = ids.filter((id) => !openElsewhere(panes, pane, id));
    void leave(gone, () => {
      onPanesChange((now) => ids.reduce((next, id) => closeTab(next, pane, id), now));
      // 没写过字的新文档，关了就不留
      for (const id of gone) if (documents.find(id)?.state === "unnamed") documents.discard(id);
    });
  };
  const closeOthers = (pane: number, id: string) =>
    close(pane, list[pane]?.tabs.filter((tab) => tab !== id) ?? []);

  const save = (id: string) => {
    const now = documents.find(id);
    if (now?.state === "unnamed") setAsking({ why: "name", document: now });
    else void documents.retry(id);
  };

  const text = shown?.content;
  const zoomBy = (by: 1 | -1): CommandState & { run: () => void } => {
    const next = ZOOMS[(ZOOMS as readonly number[]).indexOf(zoom) + by];
    return {
      disabled: next === undefined || !shown,
      run: () => next !== undefined && setZoom(next),
    };
  };
  useCommands({
    new: () => add(),
    // 搜文件的就是命令面板
    open: () => run("palette"),
    save: { disabled: !text, run: () => shown && save(shown.id) },
    "save-as": {
      disabled: !text,
      run: () =>
        // 还没起过名的，另存就是起名
        shown?.state === "unnamed"
          ? save(shown.id)
          : shown && setAsking({ why: "copy", document: shown }),
    },
    export: {
      disabled: !text,
      run: () => shown && text && download(`${shown.name}.html`, toWebPage(shown.name, text)),
    },
    "zoom-in": zoomBy(1),
    "zoom-out": zoomBy(-1),
  });

  // 文件没放进正文，落在别的地方时，浏览器会离开这一页去打开它
  useEffect(() => {
    const refuse = (event: DragEvent) => {
      if (event.defaultPrevented || !event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "none";
    };
    window.addEventListener("dragover", refuse);
    window.addEventListener("drop", refuse);
    return () => {
      window.removeEventListener("dragover", refuse);
      window.removeEventListener("drop", refuse);
    };
  }, []);

  const [over, setOver] = useState<{ pane: number; side?: Side } | null>(null);
  /** 拖着标签停在哪一栏的纸面上，只有一栏时是哪一半 */
  const placeAt = ({ x, y }: Point): { pane: number; side?: Side } | null => {
    const papers = [...(main.current?.querySelectorAll("[data-paper]") ?? [])];
    const pane = papers.findIndex((one) => {
      const { left, right, top, bottom } = one.getBoundingClientRect();
      return x >= left && x <= right && y >= top && y <= bottom;
    });
    const box = papers[pane]?.getBoundingClientRect();
    if (!box) return null;
    if (split) return { pane };
    return { pane, side: x < box.left + box.width / 2 ? "left" : "right" };
  };
  const drop = (from: number, id: string, at: Point) => {
    const place = placeAt(at);
    if (place?.side) splitTo(id, place.side);
    else if (place && place.pane !== from) open(id, place.pane);
  };

  const splitTo = (id: string, side: Side) => {
    arranged.current = true;
    setCaret((id === current && paper.current?.caret()) || "start");
    onPanesChange((now) => splitPane(now, id, side));
  };
  const splitEntries = (id: string): readonly PaletteEntry[] =>
    split
      ? [
          {
            key: "join",
            label: "合并成一栏",
            icon: Square,
            keywords: "hebingchengyilan hbcyl fenping fp",
            onSelect: () => {
              arranged.current = true;
              onPanesChange((now) => joinPanes(now, 1 - now.active));
            },
          },
        ]
      : [
          {
            key: "split-left",
            label: "在左边分屏",
            icon: PanelLeft,
            keywords: "zaizuobianfenping zzbfp",
            onSelect: () => splitTo(id, "left"),
          },
          {
            key: "split-right",
            label: "在右边分屏",
            icon: PanelRight,
            keywords: "zaiyoubianfenping zybfp",
            onSelect: () => splitTo(id, "right"),
          },
        ];
  const splitItems = (id: string) =>
    splitEntries(id).map(({ key, label, icon, onSelect }) => (
      <MenuItem key={key} icon={icon} onSelect={onSelect}>
        {label}
      </MenuItem>
    ));
  usePaletteEntries(
    current === undefined
      ? []
      : [
          ...splitEntries(current),
          {
            key: "tab-close",
            label: "关闭标签",
            keywords: "guanbibiaoqian gbbq",
            shortcut: "mod+w",
            onSelect: () => close(active, [current]),
          },
          {
            key: "tab-close-others",
            label: "关闭其他标签",
            keywords: "guanbiqitabiaoqian gbqtbq",
            disabled: (list[active]?.tabs.length ?? 0) < 2,
            onSelect: () => closeOthers(active, current),
          },
        ],
  );

  const width = useWidth(main);
  const [share, setShare] = useRemembered("editor-split", 0.5, isShare);
  const [live, setLive] = useState<number>();
  const room = width - GAP;
  const most = room - NARROWEST;
  const left = Math.max(NARROWEST, Math.min(most, Math.round((live ?? share) * room)));

  return (
    <main
      ref={main}
      onFocus={({ target }) => {
        writing.current = target.matches(".tiptap");
        keep.onFocus();
      }}
      onBlur={keep.onBlur}
      className="relative flex min-w-0 flex-1 gap-3"
    >
      <h1 className="sr-only">{shown?.name ?? "编辑器"}</h1>
      {list.map((pane, index) => (
        <Fragment key={pane.key}>
          {index === 1 && width > 0 && (
            <Splitter
              label="左边一栏的宽度"
              value={left}
              min={NARROWEST}
              max={most}
              defaultValue={Math.round(room / 2)}
              onValueChange={(value) => setLive(value / room)}
              onValueCommitted={(value) => {
                setShare(value / room);
                setLive(undefined);
              }}
            />
          )}
          <div
            style={split && index === 0 && width ? { flex: `0 0 ${left}px` } : { flex: "1 1 0" }}
            className="relative flex min-w-0"
          >
            <EditorPane
              pane={pane}
              active={index === active}
              split={split}
              find={find}
              views={views}
              zoom={zoom}
              onZoomChange={setZoom}
              onActivate={() => onPanesChange((now) => activate(now, index))}
              onSelect={(id) => open(id, index)}
              onClose={(id) => close(index, [id])}
              onCloseOthers={(id) => closeOthers(index, id)}
              onNew={() => add(index)}
              onEdit={documents.edit}
              onSave={save}
              onHeadingChange={onHeadingChange}
              splitItems={splitItems}
              tabs={{
                ref: (tab: HTMLElement | null) => {
                  tabs.current[index] = tab;
                },
                onOrderChange: (order) => onPanesChange((now) => reorder(now, index, order)),
                onDragOver: (_, at) => {
                  const place = at && placeAt(at);
                  setOver(place && (place.side || place.pane !== index) ? place : null);
                },
                onDropOver: (id, at) => drop(index, id, at),
              }}
              copied={copied}
              caret={index === active ? caret : undefined}
              handle={index === active ? paper : undefined}
              defaultFind={index === 0 ? defaultFind : undefined}
            />
            {over?.pane === index && <DropHalf side={over.side} />}
          </div>
        </Fragment>
      ))}
      <SaveDialogs
        asking={asking}
        documents={documents}
        onOpenChange={(next) => !next && setAsking(null)}
        onClose={() => asking?.then?.()}
        onCopied={(id) => {
          setCopied(id);
          open(id);
        }}
        focusAfterClose={(why) =>
          // 起名、另存为，存好了接着写。要关掉的那两种，停在旁边的标签上
          (why === "name" || why === "copy") && main.current
            ? bodyIn(main.current.querySelectorAll("[data-paper]")[active])
            : tabs.current[active]
        }
      />
      {listing && (
        <SaveListDialog
          key={listing.round}
          open={listing.open}
          onOpenChange={(next) => setListing({ ...listing, open: next })}
          unsaved={listing.unsaved}
          documents={documents}
          onShow={show}
          onDone={listing.then}
          focusAfterClose={() => tabs.current[active]}
        />
      )}
    </main>
  );
}

/** 放下以后会占的地方：左半边、右半边，或者整栏 */
const DropHalf = ({ side }: { side?: Side }) => (
  <div
    className={cx(
      "pointer-events-none absolute top-13 bottom-0 rounded-ui-xl border-2 border-ui-border-selected bg-ui-brand-muted opacity-60",
      side === "right" ? "left-1/2" : "left-0",
      side === "left" ? "right-1/2" : "right-0",
    )}
  />
);

/** 这一块多宽，还没量到时是 0 */
function useWidth(box: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [box]);
  return width;
}

/** 存成文件，由浏览器或外壳决定放到哪里 */
function download(name: string, html: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  link.download = name;
  link.click();
  // 太早放掉，有的浏览器会存成空文件
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
