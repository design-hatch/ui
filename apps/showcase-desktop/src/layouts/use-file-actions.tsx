import { Star, StarOff } from "lucide-react";
import type { RefObject } from "react";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { type Actions, CommandItems } from "./commands";
import { confirmRemove } from "./confirm-remove";
import { type FileItem, withInside } from "./files";
import { ShareSub } from "./share-items";
import type { FilesState } from "./use-files";
import { useHere } from "./use-here";

export type FileActionProps = {
  files: FilesState;
  /** 打开一个文件。图片在这一页里看大图，不用管 */
  onOpenFile: (item: FileItem) => void;
  /** 打开一个文件夹。不传时就在这一页里换过去 */
  onOpenFolder?: (item: FileItem) => void;
  /** 删掉还没传完的，就是取消上传 */
  onCancelUpload?: (ids: readonly string[]) => void;
  /** 不传时是还没做的那一句 */
  onInfo?: () => void;
  /** 还没做的几样：分享、导出、在新窗口打开 */
  onMore: () => void;
};

/** 能对选中的几项做什么。菜单栏、右键菜单、行尾的“更多”和树上的都从这里来 */
export function useFileActions(
  { files, onOpenFile, onOpenFolder, onCancelUpload, onInfo, onMore }: FileActionProps,
  /** 在哪边操作：改名的框出现在哪边，删完以后焦点停在哪边 */
  at: "tree" | "list",
  box: RefObject<HTMLElement | null>,
) {
  const here = useHere();

  const open = (item: FileItem) => {
    if (item.folder) return onOpenFolder ? onOpenFolder(item) : files.openFolder(item.id);
    if (files.blocked([item])) return;
    if (item.src === undefined) return onOpenFile(item);
    files.show(item.id);
  };
  /** 在原处看一眼，不离开这一页。文件夹和不是图片的也能看 */
  const preview = (item: FileItem) => files.blocked([item]) || files.show(item.id, true);

  const remove = (list: readonly FileItem[]) => {
    if (list.length === 0) return;
    /** 这几项和它们里面正在传的，跟着一起取消 */
    const cancel = () => {
      const gone = withInside(
        files.all,
        list.map(({ id }) => id),
      );
      const uploading = files.all.filter(({ id, upload }) => upload && gone.has(id));
      if (uploading.length) onCancelUpload?.(uploading.map(({ id }) => id));
    };
    const saved = list.filter(({ upload }) => !upload);
    // 都还没传完，取消就行，没有东西会丢
    if (saved.length === 0) return cancel();
    void confirmRemove({
      names: list.map(({ name }) => name),
      unit: "项",
      run: async () => {
        const reason = await files.remove(saved.map(({ id }) => id));
        if (!reason) cancel();
        return reason;
      },
      here,
      box,
    });
  };

  const star = (list: readonly FileItem[], starred: boolean) =>
    files.edit(
      list.map(({ id }) => id),
      { starred },
    );

  const actionsOf = (list: readonly FileItem[]): Actions => {
    const [first] = list;
    if (!first) return {};
    const ids = list.map(({ id }) => id);
    return {
      open: { run: () => open(first), disabled: list.length > 1 },
      "open-window": onMore,
      cut: () => files.blocked(list) || files.cutItems(ids),
      copy: () => files.blocked(list) || files.copyItems(ids),
      rename: {
        run: () => files.blocked([first]) || files.setRenaming({ id: first.id, at }),
        disabled: list.length > 1,
      },
      duplicate: () => files.duplicate(list),
      export: onMore,
      info: onInfo ?? onMore,
      delete: () => remove(list),
    };
  };

  const menu = (list: readonly FileItem[]) => {
    const [first] = list;
    const starred = list.every((item) => item.starred);
    return (
      <CommandItems
        icons
        actions={actionsOf(list)}
        groups={[
          [
            "open",
            "open-window",
            ...(files.query && first && list.length === 1
              ? [
                  <MenuItem key="reveal" onSelect={() => files.reveal(first.id)}>
                    打开所在的文件夹
                  </MenuItem>,
                ]
              : []),
          ],
          ["cut", "copy"],
          [
            "rename",
            "duplicate",
            <MenuItem
              key="star"
              icon={starred ? StarOff : Star}
              onSelect={() => star(list, !starred)}
            >
              {starred ? "取消收藏" : "收藏"}
            </MenuItem>,
            <ShareSub key="share" onShare={onMore} />,
            "export",
            "info",
          ],
          ["delete"],
        ]}
      />
    );
  };

  return { open, preview, remove, star, actionsOf, menu };
}
