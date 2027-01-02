import {
  ArrowUpDown,
  CloudCheck,
  Copy,
  Download,
  FolderPlus,
  House,
  Inbox,
  LayoutGrid,
  List,
  ListFilter,
  PanelRight,
  Plus,
  Star,
  StarOff,
  Trash2,
  Upload,
} from "lucide-react";
import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { Breadcrumb } from "@ui/desktop/breadcrumb";
import { Button } from "@ui/desktop/button";
import { ContextMenu } from "@ui/desktop/context-menu";
import { DropCover, type DropCoverProps } from "@ui/desktop/drop-zone";
import {
  DropdownMenu,
  MenuCheck,
  MenuDivider,
  MenuGroup,
  MenuItem,
} from "@ui/desktop/dropdown-menu";
import { cx } from "@ui/desktop/lib";
import { PageState } from "@ui/desktop/page-state";
import { StatusBar, StatusBarItem } from "@ui/desktop/status-bar";
import { toast } from "@ui/desktop/toast";
import { Toolbar, type ToolbarTool } from "@ui/desktop/toolbar";
import { useShortcut } from "@ui/desktop/use-shortcut";
import { SelectionToolbar } from "../components/selection-toolbar";
import { TransferPanel, type TransferPanelProps } from "../components/transfer-panel";
import { CommandItems, useCommands, usePaletteEntries } from "./commands";
import { ContentColumn } from "./content-column";
import { modifiedText, toggled } from "./documents";
import { fileIcon } from "./file-icons";
import {
  entryDetail,
  FILE_KINDS,
  type FileFilter,
  type FileItem,
  hasFileFilter,
  kindOf,
  NO_FILE_FILTER,
} from "./files";
import { FileSortMenu, FolderView } from "./folder-view";
import { NoResult } from "./no-result";
import { PhotoViewer, type Picture, useFocusAfterViewer } from "./photo-viewer";
import { shareEntries } from "./share-items";
import { type FileActionProps, useFileActions } from "./use-file-actions";
import { useWindowParts } from "./window-parts";

/** 上传：真正的传输由外面做，做到哪一步就传哪一个状态。每一项的 key 就是文件的 id */
export type FileUploads = Pick<
  TransferPanelProps,
  "transfers" | "open" | "onOpenChange" | "onPause" | "onResume" | "onRetry"
> &
  Pick<DropCoverProps, "drag"> & {
    onUpload: (files: readonly File[], folder: string | undefined) => void;
    onCancel: (ids: readonly string[]) => void;
  };

export type FileBrowserProps = Omit<FileActionProps, "onCancelUpload" | "onInfo"> & {
  /** 只看一个文件夹时写它的名称。不写时标题是面包屑，能走到别的文件夹 */
  title?: string;
  /** 右边有检查器：工具栏里多一个开关，“显示简介”就是打开它 */
  inspector?: boolean;
  /** 能不能上传。不传就不接拖进来的文件 */
  uploads?: FileUploads;
  /** 只搜这一个文件夹的：没有找到时，点了到全部内容里去搜 */
  onSearchAll?: () => void;
};

/** 文件夹里的内容：宫格或列表，能新建、改名、移动、上传。选中 2 项起标题行换成批量操作 */
export function FileBrowser({
  title,
  inspector = false,
  uploads,
  onSearchAll,
  ...props
}: FileBrowserProps) {
  const { files, onMore } = props;
  const { rows, chosen, setSelected, filter, setFilter, sort, setSort, viewing } = files;
  const box = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const pane = useWindowParts().inspector;
  const content = useRef<HTMLDivElement>(null);
  const panel = useCollapsed(content);
  useFocusAfterViewer(!!viewing, box);
  const { open, preview, remove, star, actionsOf, menu } = useFileActions(
    {
      ...props,
      onCancelUpload: uploads?.onCancel,
      onInfo: inspector ? () => pane.shown || pane.toggle() : undefined,
    },
    "list",
    box,
  );
  const actions = actionsOf(chosen);
  const { copy } = actions;
  useCommands({
    ...actions,
    ...(typeof copy === "function" && { copy: () => copyText(box) || copy() }),
    "new-folder": () => files.createFolder(),
    paste: { run: files.paste, disabled: !files.canPaste },
    ...(!viewing && { "select-all": files.selectAll }),
  });
  const starred = chosen.every((item) => item.starred);
  usePaletteEntries([
    ...(uploads
      ? [
          {
            key: "upload",
            label: "上传文件",
            icon: Upload,
            keywords: "shangchuanwenjian scwj",
            onSelect: () => picker.current?.click(),
          },
        ]
      : []),
    ...(chosen.length
      ? [
          {
            key: "star",
            label: starred ? "取消收藏" : "收藏",
            icon: starred ? StarOff : Star,
            keywords: starred ? "quxiaoshoucang qxsc" : "shoucang sc",
            onSelect: () => star(chosen, !starred),
          },
          ...shareEntries(onMore),
        ]
      : []),
  ]);
  // 焦点不在宫格里也能取消。正在写字、开着菜单和对话框时不接
  useShortcut("escape", () => setSelected(new Set()), { disabled: chosen.length < 2 });

  const name = title ?? files.path.at(-1)?.name ?? "全部文件";
  const heading = files.query ? "搜索结果" : name;
  const filtering = hasFileFilter(filter);
  const upload = (list: readonly File[], folder: string | undefined) => {
    if (list.length) uploads?.onUpload(list, folder);
  };
  const pick = uploads && (() => picker.current?.click());

  const crumbs = [
    ...(title
      ? [{ label: title, onSelect: files.closeViewer }]
      : [
          { label: "全部文件", icon: House, onSelect: () => files.openFolder(undefined) },
          ...files.path.map(({ id, name: label }) => ({
            label,
            onSelect: () =>
              viewing && id === files.folder ? files.closeViewer() : files.openFolder(id),
          })),
        ]),
    ...(viewing ? [{ label: viewing.name }] : []),
  ];
  const place = (
    <>
      <Breadcrumb items={crumbs} />
      <h1 className="sr-only">{viewing?.name ?? name}</h1>
    </>
  );

  const views = {
    sort: {
      key: "sort",
      icon: ArrowUpDown,
      label: "排序",
      menu: <FileSortMenu sort={sort} onSortChange={setSort} />,
    },
    list: {
      key: "list",
      icon: List,
      label: "列表",
      selected: files.view === "list",
      onSelect: () => files.setView("list"),
    },
    grid: {
      key: "grid",
      icon: LayoutGrid,
      label: "宫格",
      selected: files.view === "grid",
      onSelect: () => files.setView("grid"),
    },
  } satisfies Record<string, ToolbarTool>;
  const inspect: ToolbarTool[] = inspector
    ? [
        {
          key: "inspector",
          icon: PanelRight,
          label: "检查器",
          shortcut: "mod+alt+i",
          selected: pane.shown,
          pinned: true,
          onSelect: pane.toggle,
        },
      ]
    : [];
  const allStarred = chosen.every((item) => item.starred);

  const toolbar =
    chosen.length > 1 && !viewing ? (
      <SelectionToolbar
        title={heading}
        count={chosen.length}
        onClear={() => setSelected(new Set())}
        tools={[
          {
            key: "duplicate",
            icon: Copy,
            label: "创建副本",
            shortcut: "mod+d",
            onSelect: () => files.duplicate(chosen),
          },
          {
            key: "star",
            icon: allStarred ? StarOff : Star,
            label: allStarred ? "取消收藏" : "收藏",
            onSelect: () => star(chosen, !allStarred),
          },
          { key: "export", icon: Download, label: "导出", onSelect: onMore },
          ...inspect,
        ]}
        actions={
          <Button variant="danger" size="lg" icon={Trash2} onClick={() => remove(chosen)}>
            删除
          </Button>
        }
      />
    ) : (
      <Toolbar
        title={files.query ? heading : title && !viewing ? title : place}
        badge={files.query || (title && !viewing) ? rows.length : undefined}
        tools={[
          ...(title
            ? [
                {
                  key: "filter",
                  icon: ListFilter,
                  label: "筛选",
                  selected: filtering || undefined,
                  menu: <FileFilterMenu files={files.all} filter={filter} onChange={setFilter} />,
                },
              ]
            : []),
          views.sort,
          views.list,
          views.grid,
          ...inspect,
        ]}
        actions={
          <DropdownMenu
            align="end"
            trigger={
              <Button size="lg" icon={Plus}>
                新建
              </Button>
            }
          >
            <CommandItems icons groups={[["new-folder", "new"]]} />
            {pick && (
              <>
                <MenuDivider />
                <MenuItem icon={Upload} onSelect={pick}>
                  上传文件
                </MenuItem>
              </>
            )}
          </DropdownMenu>
        }
      />
    );

  /** 看大图时只翻图片，预览时每一项都翻得到 */
  const pictures = rows.flatMap((item): Picture[] => {
    const { id, name: title, upload: arriving } = item;
    const detail = entryDetail(item);
    if (arriving) return [];
    if (!item.folder && item.src !== undefined) return [{ id, name: title, src: item.src, detail }];
    if (!files.previewing) return [];
    const modified = modifiedText(item.modified, files.now);
    return [
      {
        id,
        name: title,
        icon: fileIcon(item),
        folder: item.folder,
        detail: item.folder ? detail : `${detail} · ${modified}`,
      },
    ];
  });

  return (
    <ContentColumn
      toolbar={toolbar}
      status={
        <StatusBar
          trailing={
            <StatusBarItem icon={CloudCheck} live>
              已同步
            </StatusBarItem>
          }
        >
          <StatusBarItem>{rows.length} 项</StatusBarItem>
          {chosen.length > 0 && <StatusBarItem>已选 {chosen.length} 项</StatusBarItem>}
        </StatusBar>
      }
    >
      <div ref={content} className="relative flex min-h-0 flex-1 flex-col">
        <ContextMenu
          menu={() =>
            chosen.length ? (
              menu(chosen)
            ) : (
              <CommandItems
                icons
                groups={[
                  ["new-folder", "new"],
                  ["paste", "select-all"],
                ]}
              />
            )
          }
        >
          <div
            ref={box}
            // 看大图时留在原处，回来还停在那里
            inert={!!viewing}
            className={cx(
              "flex min-h-0 flex-1 flex-col",
              viewing && "invisible",
              // 传输面板收成一行时给它让出地方，滚到底最后一项才露得出来
              uploads?.open && panel.collapsed && "pb-13",
            )}
          >
            <FolderView
              files={files}
              label={name}
              places={!title}
              onOpen={open}
              onPreview={preview}
              onRemove={remove}
              onDropFiles={uploads && upload}
              menu={menu}
              empty={
                files.query || filtering ? (
                  <NoResult
                    query={files.query}
                    filtering={filtering}
                    onClearFilter={() => setFilter(NO_FILE_FILTER)}
                    onClearQuery={files.clearQuery}
                    onSearchAll={onSearchAll}
                  />
                ) : (
                  <PageState
                    icon={Inbox}
                    title="文件夹是空的"
                    message={uploads ? "把文件拖进来，或者新建一个文件夹" : "新建一个文件夹"}
                    actions={
                      <Button icon={FolderPlus} onClick={() => files.createFolder()}>
                        新建文件夹
                      </Button>
                    }
                  />
                )
              }
            />
          </div>
        </ContextMenu>
        {viewing && (
          <div className="absolute inset-4 z-1 flex">
            <PhotoViewer
              photos={pictures}
              unit={files.previewing ? "项" : "张"}
              current={viewing.id}
              onCurrentChange={(id) => files.show(id, files.previewing)}
              onClose={files.closeViewer}
              onOpen={() => open(viewing)}
              onDelete={() => remove([viewing])}
            />
          </div>
        )}
        {uploads && (
          <>
            <input
              ref={picker}
              type="file"
              hidden
              multiple
              onChange={({ currentTarget: input }) => {
                const list = [...(input.files ?? [])];
                // 清空才能再选同一个文件
                input.value = "";
                upload(list, files.folder);
              }}
            />
            <DropCover
              title={`松开，添加到“${files.path.at(-1)?.name ?? "全部文件"}”`}
              drag={uploads.drag}
              onSelect={(list) => upload(list, files.folder)}
              onReject={(_, problem) => toast.error(`${problem.title}，${problem.reason}`)}
            />
            <TransferPanel
              className="absolute right-3 bottom-3"
              transfers={uploads.transfers}
              // 看大图时让开，它会盖住下面的说明
              open={uploads.open && !viewing}
              {...panel}
              onOpenChange={uploads.onOpenChange}
              onPause={uploads.onPause}
              onResume={uploads.onResume}
              onRetry={uploads.onRetry}
              onCancel={uploads.onCancel}
              onReveal={files.reveal}
            />
          </>
        )}
      </div>
    </ContentColumn>
  );
}

/** 检查器这类地方选中了一段文字时，⌘C 复制的是它，不是列表里的文件。复制了就是 true */
function copyText(list: RefObject<HTMLElement | null>) {
  const selection = getSelection();
  if (!selection || selection.isCollapsed || list.current?.contains(document.activeElement))
    return false;
  return document.execCommand("copy");
}

/** 内容矮于多少时，展开的传输面板会盖住大半个文件夹 */
const SHORT = 440;

/** 传输面板收成一行没有。内容变矮时自己收起，之后点开了就开着，直到又变高 */
function useCollapsed(content: RefObject<HTMLElement | null>) {
  const [collapsed, setCollapsed] = useState(false);
  useLayoutEffect(() => {
    const { current: box } = content;
    if (!box) return;
    let short = false;
    const measure = () => {
      const height = box.clientHeight;
      // 藏起来时量到的是 0，不算变矮
      if (height === 0 || height < SHORT === short) return;
      short = height < SHORT;
      setCollapsed(short);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [content]);
  return { collapsed, onCollapsedChange: setCollapsed };
}

/** 筛选：几项可以一起勾，勾的时候菜单不收起。只列文件夹里有的种类 */
function FileFilterMenu({
  files,
  filter,
  onChange,
}: {
  files: readonly FileItem[];
  filter: FileFilter;
  onChange: (filter: FileFilter) => void;
}) {
  const found = new Set(files.map(kindOf));
  return (
    <>
      <MenuGroup title="种类">
        {FILE_KINDS.filter(({ value }) => found.has(value) || filter.kinds.includes(value)).map(
          ({ value, label }) => (
            <MenuCheck
              key={value}
              keepOpen
              checked={filter.kinds.includes(value)}
              onCheckedChange={() => onChange({ ...filter, kinds: toggled(filter.kinds, value) })}
            >
              {label}
            </MenuCheck>
          ),
        )}
      </MenuGroup>
      <MenuDivider />
      <MenuCheck
        keepOpen
        checked={filter.starred}
        onCheckedChange={(starred) => onChange({ ...filter, starred })}
      >
        只看收藏的
      </MenuCheck>
      <MenuDivider />
      <MenuItem disabled={!hasFileFilter(filter)} onSelect={() => onChange(NO_FILE_FILTER)}>
        清空筛选
      </MenuItem>
    </>
  );
}
