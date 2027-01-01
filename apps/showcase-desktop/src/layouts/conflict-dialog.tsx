import { ActionRow } from "@ui/desktop/action-row";
import { Dialog, DialogClose, DialogSubmit } from "@ui/desktop/dialog";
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
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      wide
      title={`“${name}”有两个不同的版本`}
      message="保留两份时，会多出一个名字带“副本”的文件。"
      onSubmit={() => onResolve("both")}
      actions={
        <ActionRow
          primary={<DialogSubmit>保留两份</DialogSubmit>}
          cancel={<DialogClose onClick={() => onResolve("latest")}>用最新的</DialogClose>}
        />
      }
      focusAfterClose={focusAfterClose}
    >
      <ul className="grid grid-cols-2 gap-3">
        <VersionCard source="这台电脑" version={mine} latest={latest === "mine"} now={now} />
        <VersionCard source="另一份" version={theirs} latest={latest === "theirs"} now={now} />
      </ul>
    </Dialog>
  );
}

function VersionCard({
  source,
  version: { owner, modified, size },
  latest,
  now,
}: {
  /** 哪一份，例如“这台电脑” */
  source: string;
  version: Version;
  latest: boolean;
  now: string;
}) {
  return (
    <li className="flex min-w-0 flex-col gap-0.5 rounded-ui-md bg-ui-bg-sunken p-3 forced-colors:border">
      <span className="flex min-h-5 min-w-0 items-center gap-2 text-ui-xs text-ui-text-secondary">
        <span className="min-w-0 wrap-anywhere">{source}</span>
        {latest && (
          <span className="shrink-0 rounded-ui-sm bg-ui-bg-surface px-1.5 text-ui-2xs font-ui-medium text-ui-brand-text">
            最新
          </span>
        )}
      </span>
      <span className="text-ui-sm font-ui-medium wrap-anywhere text-ui-text-primary">
        {dayText(modified, now)}
      </span>
      <span className="text-ui-xs wrap-anywhere text-ui-text-secondary">
        {owner} · {fileSize(size)}
      </span>
    </li>
  );
}
