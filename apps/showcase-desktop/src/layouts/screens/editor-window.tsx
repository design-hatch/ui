import { Heading1, Heading2, Heading3 } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { Table } from "@/components/ui/table";
import { EDITOR_BUDGET, EDITOR_DOCUMENTS, EDITOR_UNSAVED } from "../../samples/editor-documents";
import { PALETTE_COMMANDS, PALETTE_FILES } from "../../samples/editor-palette";
import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import { PHOTOS } from "../../samples/photos";
import type { AppPaletteProps } from "../app-palette";
import { createDocuments } from "../document-store";
import { outlineOf } from "../document-text";
import { FILE_ICONS, type FileView } from "../editor-pane";
import type { Pane, Panes } from "../editor-panes";
import { EditorWorkspace, type WorkspaceHandle } from "../editor-workspace";
import type { FindText } from "../find-bar";
import { useKept } from "../use-kept";
import { InWindow } from "./in-window";
import { useGo } from "./use-go";

const LISTED = new Set(PALETTE_FILES.map(({ value }) => value));
const LEVELS = [Heading1, Heading2, Heading3] as const;

const VIEWS: Readonly<Record<string, FileView>> = {
  budget: {
    detail: `${EDITOR_BUDGET.length} 行`,
    view: (
      <Table
        label="预算表"
        rows={EDITOR_BUDGET}
        rowKey={({ id }) => id}
        rowLabel={({ item }) => item}
        columns={[
          { key: "item", title: "用在哪里", render: ({ item }) => item },
          { key: "count", title: "数量", width: 160, render: ({ count }) => count },
          {
            key: "money",
            title: "金额（元）",
            width: 160,
            align: "right",
            numeric: true,
            render: ({ money }) => money.toLocaleString("en-US"),
          },
        ]}
      />
    ),
  },
  cover: {
    detail: "1344 × 756",
    view: <img src={PHOTOS[0]?.src} alt="封面图" className="mx-auto max-w-full rounded-ui-lg" />,
  },
};

const pane = (key: number, tabs: readonly string[], current: string): Pane => ({
  key,
  tabs,
  current,
});
const ONE: Panes = {
  list: [pane(1, ["plan", "meeting", "budget", "cover"], "plan")],
  active: 0,
};
const TWO: Panes = {
  list: [pane(1, ["plan", "meeting"], "plan"), pane(2, ["plan", "meeting"], "meeting")],
  active: 0,
};

/** 文档窗口：左边是正在写的那一份的大纲。编辑器的几屏都是它，只是打开时停在不同的地方 */
export function EditorWindow({
  split = false,
  unsaved = false,
  find,
  palette,
}: {
  /** 一打开就分成两栏 */
  split?: boolean;
  /** 磁盘满了没保存上，正要关掉它 */
  unsaved?: boolean;
  /** 一打开就在找什么 */
  find?: FindText;
  palette?: Partial<AppPaletteProps>;
}) {
  const go = useGo();
  const [documents] = useKept("documents", () =>
    createDocuments(unsaved ? EDITOR_UNSAVED : EDITOR_DOCUMENTS, {
      save: () => fakeRequest(),
      now: () => NOW.slice(-5),
    }),
  );
  const [panes, setPanes] = useKept<Panes>("panes", split ? TWO : ONE);
  const [heading, setHeading] = useState(0);
  const workspace = useRef<WorkspaceHandle>(null);
  const files = useSyncExternalStore(documents.subscribe, documents.get, documents.get);
  const current = panes.list[panes.active]?.current;
  const content = files.find(({ id }) => id === current)?.content;
  const outline = content ? outlineOf(content) : [];

  return (
    <InWindow
      // 分成两栏时没有侧边栏，标题栏里只写应用名
      title="应用名"
      groups={
        panes.list.length > 1
          ? []
          : [
              {
                key: "outline",
                label: "大纲",
                items: outline.map(({ index, level, text }) => ({
                  key: String(index),
                  label: text,
                  icon: LEVELS[level - 1] ?? Heading3,
                })),
                content: outline.length === 0 && (
                  <p className="px-3 text-ui-xs text-ui-text-tertiary">
                    {content
                      ? "写上标题，这里会列出来"
                      : current
                        ? "这一份没有大纲"
                        : "没有打开的文档"}
                  </p>
                ),
              },
            ]
      }
      current={String(heading)}
      onSelect={(key) => workspace.current?.goTo(Number(key))}
      palette={{
        // 这几份就在这个窗口里打开，别的去它自己的那一屏
        files: [
          ...PALETTE_FILES.map(({ screen, ...item }) => ({
            ...item,
            onSelect: () =>
              documents.find(item.value) ? workspace.current?.open(item.value) : go(screen),
          })),
          // 关掉了的也找得回来，开着的看标签就行
          ...files
            .filter(
              ({ id }) => !LISTED.has(id) && !panes.list.some(({ tabs }) => tabs.includes(id)),
            )
            .map(({ id, name, kind }) => ({
              value: id,
              label: name,
              detail: "刚关掉的",
              icon: FILE_ICONS[kind],
              onSelect: () => workspace.current?.open(id),
            })),
        ],
        // 这里的“打开”就是这个面板
        without: ["open"],
        commands: PALETTE_COMMANDS.map(({ screen: _, ...item }) => ({
          ...item,
          onSelect: () => workspace.current?.add(),
        })),
        ...palette,
      }}
      // 让开状态栏和悬浮工具条
      toastBottom={120}
    >
      <EditorWorkspace
        ref={workspace}
        documents={documents}
        panes={panes}
        onPanesChange={setPanes}
        views={VIEWS}
        onHeadingChange={setHeading}
        defaultFind={find}
        defaultAsking={unsaved ? "plan" : undefined}
      />
    </InWindow>
  );
}
