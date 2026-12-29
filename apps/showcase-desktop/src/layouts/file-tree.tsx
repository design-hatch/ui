import { useMemo, useRef } from "react";
import { ContextMenu } from "@/components/ui/context-menu";
import { Tree, type TreeNode } from "@/components/ui/tree";
import { CommandItems } from "./commands";
import { fileIcon } from "./file-icons";
import { type FileNode, treeOf } from "./files";
import { takeDropped } from "./take-dropped";
import { type FileActionProps, useFileActions } from "./use-file-actions";

const withIcons = (nodes: readonly FileNode[]): TreeNode[] =>
  nodes.map(({ key, label, folder, children }) => ({
    key,
    label,
    // 文件夹的图标跟着展开、收起换，由树自己画
    ...(folder
      ? { folder, children: withIcons(children ?? []) }
      : { icon: fileIcon({ name: label }) }),
  }));

export type FileTreeProps = FileActionProps & {
  onDropFiles?: (files: readonly File[], folder: string) => void;
};

/** 侧边栏里的文件树，停在现在打开的文件夹上。点文件夹打开它，点文件就到它的文件夹里选中它 */
export function FileTree({ onDropFiles, ...props }: FileTreeProps) {
  const { files } = props;
  const box = useRef<HTMLDivElement>(null);
  const { open, remove, menu } = useFileActions(props, "tree", box);
  const nodes = useMemo(() => withIcons(treeOf(files.all)), [files.all]);
  const current = files.treeKey === undefined ? undefined : files.find(files.treeKey);
  return (
    <ContextMenu
      menu={() => (current ? menu([current]) : <CommandItems icons groups={[["new-folder"]]} />)}
    >
      <Tree
        ref={box}
        label="文件"
        nodes={nodes}
        expanded={files.expanded}
        onExpandedChange={files.setExpanded}
        selected={useMemo(() => new Set(current && [current.id]), [current?.id])}
        onSelectedChange={(keys) => {
          const [key] = keys;
          if (key !== undefined) files.pickInTree(key);
        }}
        onOpen={(id) => {
          const item = files.find(id);
          if (item) open(item);
        }}
        onDelete={() => current && remove([current])}
        onRename={files.rename}
        renaming={files.renaming?.at === "tree" ? files.renaming.id : null}
        onRenamingChange={(id) => files.setRenaming(id === null ? null : { id, at: "tree" })}
        cut={files.cut}
        onCut={files.cutItems}
        onCopy={files.copyItems}
        onPaste={files.paste}
        onMove={files.move}
        canMove={files.canMove}
        onDropFiles={onDropFiles && takeDropped(onDropFiles)}
        dragScope="files"
      />
    </ContextMenu>
  );
}
