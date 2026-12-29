import { Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconButton } from "@/components/ui/icon-button";
import type { Transfer } from "@/components/ui/transfer-panel";
import { fakeRequest } from "../../samples/fake-request";
import { DROPPED, FOLDERS } from "../../samples/files-folders";
import { NOW } from "../../samples/now";
import { FileBrowser } from "../file-browser";
import { fileIcon } from "../file-icons";
import { MB } from "../file-size";
import { FileTree } from "../file-tree";
import { fileCopyName, type FileItem, kindOf, withInside } from "../files";
import { type FileChanges, useFiles } from "../use-files";
import { useKept } from "../use-kept";
import { InWindow, notYet } from "./in-window";
import { useFakeUploads } from "./use-fake-uploads";
import { useFolderHistory } from "./use-folder-history";
import { useGo } from "./use-go";

const FOLDER = "meetings";
const idOf = (name: string) => `${FOLDER}/${name}`;
const ARRIVED: readonly FileItem[] = DROPPED.map((file) => ({
  ...file,
  id: idOf(file.name),
  parent: FOLDER,
  modified: NOW,
}));
/** 照设计稿：演示.pptx 正在传，另外两个传完了 */
const TRANSFERS: readonly Transfer[] = [
  {
    key: idOf("演示.pptx"),
    name: "演示.pptx",
    icon: fileIcon({ name: "演示.pptx" }),
    state: "running",
    loaded: 3.1 * MB,
    total: 5.2 * MB,
    remaining: 4,
  },
  ...["合影.png", "议程.md"].map((name): Transfer => {
    const total = DROPPED.find((file) => file.name === name)?.size ?? 0;
    return {
      key: idOf(name),
      name,
      icon: fileIcon({ name }),
      state: "done",
      loaded: total,
      total,
    };
  }),
];

/** 假装的服务器：等一会儿，成了再改这里的 */
export function useFakeFiles(first: readonly FileItem[]) {
  const [items, setItems] = useKept("files", first);
  const change = async (next: (all: readonly FileItem[]) => readonly FileItem[], wait = 300) => {
    const reason = await fakeRequest(wait);
    if (!reason) setItems(next);
    return reason;
  };
  const changes: FileChanges = {
    onUpdate: (ids, edit) =>
      change((all) => all.map((item) => (ids.includes(item.id) ? { ...item, ...edit } : item))),
    onAdd: (added) => change((all) => [...all, ...added]),
    onRemove: (ids) =>
      change((all) => {
        const gone = withInside(all, ids);
        return all.filter(({ id }) => !gone.has(id));
      }, 800),
    onMove: (ids, parent) =>
      change((all) => all.map((item) => (ids.includes(item.id) ? { ...item, parent } : item))),
  };
  return { items, setItems, changes };
}

/** 文件管理和它的窗口，用示例数据。dragging 是正拖着三个文件，还没松手 */
export function FileBrowserWindow({ dragging = false }: { dragging?: boolean }) {
  const go = useGo();
  const [query, setQuery] = useKept("query", "");
  const { items, setItems, changes } = useFakeFiles(dragging ? FOLDERS : [...FOLDERS, ...ARRIVED]);
  const { folder, nav, go: openFolder } = useFolderHistory(FOLDER);
  const uploads = useFakeUploads(dragging ? [] : TRANSFERS);
  const [held, setHeld] = useKept("held", dragging);

  const states = new Map(uploads.transfers.map(({ key, state }) => [key, state]));
  const files = useFiles({
    items: items.map((item) => {
      const state = states.get(item.id);
      return state === undefined || state === "done"
        ? item
        : { ...item, upload: state === "error" ? "failed" : "running" };
    }),
    folder: items.some(({ id }) => id === folder) ? folder : undefined,
    onFolderChange: openFolder,
    selected: dragging ? [] : ["first-meeting"],
    query: query.trim(),
    onClearQuery: () => setQuery(""),
    now: NOW,
    ...changes,
  });

  const start = (
    list: readonly { name: string; size: number; src?: string }[],
    parent: string | undefined,
  ) => {
    const taken = items.filter((item) => item.parent === parent).map(({ name }) => name);
    const added = list.map((file): FileItem => {
      const name = taken.includes(file.name) ? fileCopyName(file, taken) : file.name;
      taken.push(name);
      return { ...file, id: crypto.randomUUID(), name, parent, modified: NOW };
    });
    setHeld(false);
    setItems((all) => [...all, ...added]);
    uploads.start(
      added.map((item) => ({
        key: item.id,
        name: item.name,
        icon: fileIcon(item),
        total: item.folder ? 0 : item.size,
      })),
    );
  };
  const upload = (list: readonly File[], parent: string | undefined) =>
    start(
      list.map((file) => ({
        name: file.name,
        size: file.size,
        ...(kindOf(file) === "image" && { src: URL.createObjectURL(file) }),
      })),
      parent,
    );
  const cancel = (ids: readonly string[]) => {
    uploads.onCancel(ids);
    setItems((all) => all.filter(({ id }) => !ids.includes(id)));
  };

  useHeldFiles(held, (dropped) => (dropped ? start(DROPPED, files.folder) : setHeld(false)));

  const actions = {
    files,
    onOpenFile: (item: FileItem) => (kindOf(item) === "text" ? go("编辑器_文档") : notYet()),
    onCancelUpload: cancel,
    onMore: notYet,
  };
  return (
    <InWindow
      current="meetings"
      nav={nav}
      search={{ value: query, onValueChange: setQuery }}
      groups={[
        {
          key: "files",
          label: "文件",
          action: (
            <IconButton
              icon={Plus}
              label="新建文件夹"
              size="sm"
              onClick={() => files.createFolder()}
            />
          ),
          content: <FileTree {...actions} onDropFiles={upload} />,
        },
      ]}
    >
      <FileBrowser
        {...actions}
        uploads={{
          ...uploads,
          onUpload: upload,
          onCancel: cancel,
          drag: held ? { count: DROPPED.length } : null,
        }}
      />
    </InWindow>
  );
}

/**
 * “内容_拖入文件”打开时手上就拖着三个文件，照设计稿。在内容上点一下就是松手，点别处、按 Esc 是不要了。
 * 真的从系统里拖文件进来走的是 DropCover 自己
 */
function useHeldFiles(held: boolean, onLeave: (dropped: boolean) => void) {
  const latest = useRef(onLeave);
  useEffect(() => {
    latest.current = onLeave;
  });
  useEffect(() => {
    if (!held) return;
    const onPress = ({ target }: PointerEvent) =>
      latest.current(target instanceof Element && !!target.closest("main section"));
    const onKeyDown = ({ key }: KeyboardEvent) => key === "Escape" && latest.current(false);
    window.addEventListener("pointerup", onPress);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerup", onPress);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [held]);
}
