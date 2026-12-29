import {
  Check,
  Circle,
  CircleAlert,
  FilePlus,
  FileText,
  Image,
  RefreshCw,
  Sheet,
} from "lucide-react";
import { type ReactNode, type Ref, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ContextMenu } from "@/components/ui/context-menu";
import { DocumentTabs, type DocumentTabsProps } from "@/components/ui/document-tabs";
import { DropdownMenu, MenuChoices, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { StatusBar, StatusBarItem } from "@/components/ui/status-bar";
import { useShortcutOf } from "./commands";
import { DocumentEditor, type DocumentHandle } from "./document-editor";
import type { SaveState, StoredDocument } from "./document-store";
import { countWords, type DocumentContent } from "./document-text";
import type { Pane } from "./editor-panes";
import type { FindText } from "./find-bar";
import { useWindowParts } from "./window-parts";

export const FILE_ICONS = { text: FileText, sheet: Sheet, image: Image } as const;
export const ZOOMS = [50, 75, 90, 100, 110, 125, 150, 175, 200] as const;
const ZOOM_OPTIONS = ZOOMS.map((zoom) => ({ value: String(zoom), label: `${zoom}%` }));

const SAVES = {
  saved: { icon: Check, text: "已保存" },
  saving: { icon: RefreshCw, text: "正在保存" },
  failed: { icon: CircleAlert, text: "保存失败" },
  unnamed: { icon: Circle, text: "没保存" },
} as const satisfies Record<SaveState, object>;

/** 不是正文的文件怎么看，例如表格和图片 */
export type FileView = {
  view: ReactNode;
  /** 状态栏左边写什么，例如“12 行” */
  detail: string;
};

export type EditorPaneProps = {
  pane: Pane;
  /** 正在用的是这一栏 */
  active: boolean;
  /** 左右分成了两栏 */
  split: boolean;
  find: (id: string) => StoredDocument | undefined;
  /** 不是正文的文件，按 id 取 */
  views: Readonly<Record<string, FileView>>;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onActivate: () => void;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  /** 只留下这一个 */
  onCloseOthers: (id: string) => void;
  onNew: () => void;
  onEdit: (id: string, content: DocumentContent) => void;
  /** 点了“没保存”“保存失败” */
  onSave: (id: string) => void;
  onHeadingChange: (heading: number) => void;
  /** 分屏、合并这几项，写在标签的右键菜单和工具条的“更多”里 */
  splitItems: (id: string) => ReactNode;
  tabs: Pick<DocumentTabsProps, "onOrderChange" | "onDropOver" | "onDragOver" | "ref">;
  /** 正在看的那一份正文 */
  handle?: Ref<DocumentHandle>;
  /** 刚另存出来的那一份 */
  copied?: string;
  /** 刚分屏出来的这一栏，光标接着原来那里 */
  caret?: number | "start";
  /** 一打开就在这一份里找 */
  defaultFind?: FindText;
};

/** 这一块里正看着的正文 */
export const bodyIn = (box: Element | null | undefined) =>
  [...(box?.querySelectorAll<HTMLElement>(".tiptap") ?? [])].find((body) => body.offsetWidth > 0);

/** 编辑器的一栏：上面是标签，下面是纸面和状态栏 */
export function EditorPane({
  pane: { tabs, current },
  active,
  split,
  find,
  views,
  zoom,
  onZoomChange,
  onActivate,
  onSelect,
  onClose,
  onCloseOthers,
  onNew,
  onEdit,
  onSave,
  onHeadingChange,
  splitItems,
  tabs: tabProps,
  handle,
  copied,
  caret,
  defaultFind,
}: EditorPaneProps) {
  const { statusBar } = useWindowParts();
  const shortcutOf = useShortcutOf();
  /** 看过的都留着：换回来时光标、撤销和滚到哪里都还在 */
  const [seen, setSeen] = useState<readonly string[]>([]);
  if (current !== undefined && !seen.includes(current)) setSeen([...seen, current]);
  const [pointed, setPointed] = useState<string>();
  const [first] = useState(current);
  const box = useRef<HTMLDivElement>(null);
  /** 光标在正文里。用快捷键换标签、关标签以后，接着在新的那一份里写 */
  const writing = useRef(false);
  const [landing, setLanding] = useState<string>();
  useLayoutEffect(() => {
    // 对话框里正问着这一份，焦点归它
    if (!box.current || document.activeElement?.closest("[data-modal][data-open]")) return;
    const tab = box.current.querySelector<HTMLElement>("[data-tab][aria-current]");
    if (!writing.current) {
      // 停在标签上按快捷键换的，焦点跟着走
      if (
        document.activeElement?.matches("[data-tab]") &&
        box.current.contains(document.activeElement)
      )
        tab?.focus();
      return;
    }
    const body = bodyIn(box.current);
    if (body) return body.focus({ preventScroll: true });
    // 第一次看它，正文还没建好；表格、图片没有正文，停在标签上
    setLanding(current);
    tab?.focus();
  }, [current]);
  const shown = current === undefined ? undefined : find(current);
  const view = current === undefined ? undefined : views[current];
  const open = tabs.flatMap((id) => find(id) ?? []);

  return (
    <div
      ref={box}
      onFocus={({ target }) => {
        writing.current = target.matches(".tiptap");
      }}
      onFocusCapture={onActivate}
      onPointerDownCapture={onActivate}
      className="flex min-w-0 flex-1 flex-col gap-3"
    >
      <ContextMenu
        menu={() => (
          <TabMenu
            id={pointed ?? current}
            tabs={tabs}
            onNew={onNew}
            onClose={onClose}
            onCloseOthers={onCloseOthers}
            splitItems={splitItems}
          />
        )}
      >
        <div
          onContextMenuCapture={({ target }) =>
            setPointed((target as Element).closest<HTMLElement>("[data-item]")?.dataset["item"])
          }
        >
          <DocumentTabs
            {...tabProps}
            label={split ? "这一栏打开的文档" : undefined}
            items={open.map(({ id, name, kind, state }) => ({
              value: id,
              label: name,
              icon: FILE_ICONS[kind],
              unsaved: state === "failed" || state === "unnamed",
            }))}
            value={current ?? ""}
            onValueChange={onSelect}
            onClose={(id) => onClose(id)}
            onAdd={onNew}
            addLabel="新建文档"
            addShortcut={shortcutOf("new")}
            shortcuts={active}
          />
        </div>
      </ContextMenu>
      <section
        aria-label={shown?.name ?? "没有打开的文档"}
        data-paper=""
        className="flex min-h-0 flex-1 flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface shadow-ui-sm forced-colors:outline"
      >
        <div className="relative flex min-h-0 flex-1 flex-col">
          {open.map(
            ({ id, name, content, state }) =>
              content &&
              (seen.includes(id) || id === current) && (
                <DocumentEditor
                  key={id}
                  ref={id === current ? handle : undefined}
                  name={name}
                  content={content}
                  onContentChange={(next) => onEdit(id, next)}
                  shown={id === current}
                  active={active && id === current}
                  zoom={zoom}
                  compact={split}
                  autoFocus={
                    state === "unnamed" || id === copied
                      ? "end"
                      : id === landing
                        ? "start"
                        : id === first
                          ? caret
                          : undefined
                  }
                  defaultFind={id === first ? defaultFind : undefined}
                  onHeadingChange={onHeadingChange}
                  more={splitItems(id)}
                />
              ),
          )}
          {view && (
            <ScrollArea label={shown?.name} className="min-h-0 flex-1">
              <div style={{ zoom: zoom / 100 }} className="p-6">
                {view.view}
              </div>
            </ScrollArea>
          )}
          {!shown && (
            <EmptyState
              icon={FileText}
              title="没有打开的文档"
              description="新建一份，或者用命令面板找到要看的。"
              action={
                <Button icon={FilePlus} onClick={onNew}>
                  新建文档
                </Button>
              }
              className="m-auto"
            />
          )}
        </div>
        {statusBar.shown && shown && (
          <StatusBar
            end={
              <>
                {shown.content && <SaveItem document={shown} onSave={() => onSave(shown.id)} />}
                <DropdownMenu
                  side="top"
                  align="end"
                  width="sm"
                  trigger={
                    <StatusBarItem aria-label={`缩放，现在 ${zoom}%`}>{zoom}%</StatusBarItem>
                  }
                >
                  <MenuChoices
                    title="缩放"
                    options={ZOOM_OPTIONS}
                    value={String(zoom)}
                    onValueChange={(value) => onZoomChange(Number(value))}
                  />
                </DropdownMenu>
              </>
            }
          >
            <StatusBarItem>
              {shown.content
                ? `${countWords(shown.content).toLocaleString("en-US")} 字`
                : view?.detail}
            </StatusBarItem>
          </StatusBar>
        )}
      </section>
    </div>
  );
}

function SaveItem({
  document: { state, reason },
  onSave,
}: {
  document: StoredDocument;
  onSave: () => void;
}) {
  const { icon, text } = SAVES[state];
  const failed = state === "failed";
  return (
    <StatusBarItem
      live
      icon={icon}
      tone={failed ? "error" : "default"}
      title={failed ? `${reason}，点按重试` : undefined}
      onClick={failed || state === "unnamed" ? onSave : undefined}
    >
      {text}
    </StatusBarItem>
  );
}

/** 在标签上点右键。点在空白处的，说的是正在看的那一份 */
function TabMenu({
  id,
  tabs,
  onNew,
  onClose,
  onCloseOthers,
  splitItems,
}: Pick<EditorPaneProps, "onNew" | "onClose" | "onCloseOthers" | "splitItems"> & {
  id: string | undefined;
  tabs: readonly string[];
}) {
  const shortcutOf = useShortcutOf();
  return (
    <>
      <MenuItem icon={FilePlus} shortcut={shortcutOf("new")} onSelect={onNew}>
        新建文档
      </MenuItem>
      {id !== undefined && (
        <>
          <MenuDivider />
          {splitItems(id)}
          <MenuDivider />
          <MenuItem onSelect={() => onClose(id)}>关闭</MenuItem>
          <MenuItem disabled={tabs.length < 2} onSelect={() => onCloseOthers(id)}>
            关闭其他
          </MenuItem>
        </>
      )}
    </>
  );
}
