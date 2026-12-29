import { Dialog, DialogCompare } from "@/components/ui/dialog";
import { dayText, type DocumentItem } from "./documents";
import { fileSize } from "./file-size";

/** 一个版本：谁在什么时候改的、多大 */
export type Version = Pick<DocumentItem, "owner" | "modified" | "size">;

export type ConflictDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 哪一份文档 */
  name: string;
  /** 这台电脑上的 */
  mine: Version;
  /** 别处改过的那一份 */
  theirs: Version;
  now: string;
  /** 没做成时返回原因，对话框留着 */
  onResolve: (keep: "both" | "latest") => Promise<string | undefined>;
  /** 处理完，打开它的“1 项有冲突”就没了，焦点放到哪里 */
  focusAfterClose?: () => HTMLElement | null | undefined;
};

/** 同步冲突：同一份文档在两处都改过。能自动合并的不要走到这里；默认两份都留下，什么都不会丢，按 Esc 先放着 */
export function ConflictDialog({
  open,
  onOpenChange,
  name,
  mine,
  theirs,
  now,
  onResolve,
  focusAfterClose,
}: ConflictDialogProps) {
  const latest = mine.modified >= theirs.modified ? "mine" : "theirs";
  const version = (
    value: "mine" | "theirs",
    source: string,
    { owner, modified, size }: Version,
  ) => ({
    value,
    source,
    tag: value === latest ? "最新" : undefined,
    title: dayText(modified, now),
    lines: [`${owner} · ${fileSize(size)}`],
  });
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      wide
      title={`“${name}”有两个不同的版本`}
      description="保留两份时，会多出一个名字带“副本”的文件。"
      primary={{ label: "保留两份", onClick: () => onResolve("both") }}
      cancel={{ label: "用最新的", onClick: () => onResolve("latest") }}
      focusAfterClose={focusAfterClose}
    >
      <DialogCompare
        versions={[version("mine", "这台电脑", mine), version("theirs", "另一份", theirs)]}
      />
    </Dialog>
  );
}
