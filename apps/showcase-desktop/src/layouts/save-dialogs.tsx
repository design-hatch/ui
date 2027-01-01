import { useRef, useState } from "react";
import { ActionRow } from "@ui/desktop/action-row";
import {
  Dialog,
  DialogClose,
  type DialogProps,
  type DialogResult,
  DialogSubmit,
} from "@ui/desktop/dialog";
import { TextField } from "@ui/desktop/text-field";
import { PickList } from "../components/pick-list";
import type { Documents, StoredDocument } from "./document-store";
import { nameProblem } from "./documents";
import { FILE_ICONS } from "./editor-pane";

/**
 * 要先问一句的几种情形，都由编辑器打开。
 * failed：要关，可是没保存上。unnamed：要关，还没起过名。name：⌘S 时还没起过名。copy：另存为
 */
export type Asking = {
  why: "failed" | "unnamed" | "name" | "copy";
  /** 问的时候是什么样。之后重试又变了，写着的话不跟着变 */
  document: StoredDocument;
};

/** 关掉一份没保存上的文档、给新文档起名、另存为 */
export function SaveDialogs({
  asking,
  documents,
  onOpenChange,
  onClose,
  onCopied,
  focusAfterClose,
}: {
  asking: Asking | null;
  documents: Documents;
  onOpenChange: (open: boolean) => void;
  /** 能关掉这份文档了：存好了，或者选了不保存 */
  onClose: () => void;
  /** 另存好了，新的那一份的 id */
  onCopied: (id: string) => void;
  /** 问完了焦点去哪里 */
  focusAfterClose: (why: Asking["why"]) => HTMLElement | null | undefined;
}) {
  // 收起的动画里还要看得到原来的话
  const [last, setLast] = useState(asking);
  if (asking && asking !== last) setLast(asking);
  if (!last) return null;
  const { why, document } = last;
  const common = {
    open: asking !== null,
    onOpenChange,
    focusAfterClose: () => focusAfterClose(why),
  };
  const { id, name, reason = "", savedAt } = document;
  if (why === "failed")
    return (
      <UnsavedDialog
        {...common}
        name={name}
        reason={reason}
        since={savedAt}
        onRetry={() => documents.retry(id)}
        onDiscard={() => documents.discard(id)}
        onDone={onClose}
      />
    );
  return (
    <NameDialog
      key={`${why} ${id}`}
      {...common}
      title={{ unnamed: `要保存“${name}”吗？`, name: "保存文档", copy: "另存为" }[why]}
      message={why === "unnamed" ? "不保存的话，写的内容会丢失。" : undefined}
      onDiscard={
        why === "unnamed"
          ? () => {
              documents.discard(id);
              onClose();
            }
          : undefined
      }
      initial={why === "copy" ? `${name} 副本` : ""}
      // 自己现在的名字也不能用：另存的要换一个，新建的还没有名字
      taken={documents.get().map((one) => one.name)}
      onSave={async (next) => {
        if (why === "copy") {
          const result = await documents.copy(id, next);
          if ("reason" in result) return result.reason;
          return onCopied(result.id);
        }
        const failed = await documents.name(id, next);
        if (!failed && why === "unnamed") onClose();
        return failed;
      }}
    />
  );
}

/** 要关掉没保存上的一份：再试一次，或者不要这次的改动 */
export function UnsavedDialog({
  name,
  reason,
  since,
  onRetry,
  onDiscard,
  onDone,
  ...rest
}: Pick<DialogProps, "open" | "onOpenChange" | "focusAfterClose"> & {
  name: string;
  /** 为什么没保存上 */
  reason: string;
  /** 上次保存好是几点，例如 14:26 */
  since?: string;
  /** 再试一次，还是没成功时返回原因 */
  onRetry: () => Promise<string | undefined>;
  onDiscard?: () => void;
  /** 能关掉它了：存好了，或者选了不保存 */
  onDone: () => void;
}) {
  return (
    <Dialog
      {...rest}
      title={`“${name}”没能保存`}
      message={`${reason}。现在关闭的话，${since ? `${since} 以后` : "没保存"}的改动会丢失。`}
      onSubmit={async () => {
        const again = await onRetry();
        if (!again) onDone();
        return again;
      }}
      actions={
        <ActionRow
          primary={<DialogSubmit>重试</DialogSubmit>}
          cancel={<DialogClose>取消</DialogClose>}
          other={
            <DialogClose
              onClick={() => {
                onDiscard?.();
                onDone();
              }}
            >
              不保存
            </DialogClose>
          }
        />
      }
    />
  );
}

/**
 * 关窗口、关好几个标签时，没存好的有好几份：一次列完，勾上的保存，没勾的不要了。
 * 还没起名的，点了保存再一份一份问名称；取消一次就回到这张清单，什么都不关
 */
export function SaveListDialog({
  open,
  onOpenChange,
  unsaved,
  documents,
  onShow,
  onDone,
  focusAfterClose,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 一开始没存好的几份 */
  unsaved: readonly StoredDocument[];
  documents: Documents;
  /** 正在问哪一份的名称，先让人看到它 */
  onShow: (id: string) => void;
  /** 每一份都有着落了：存好了，或者选了不保存 */
  onDone: () => void;
  focusAfterClose: () => HTMLElement | null | undefined;
}) {
  const [left, setLeft] = useState(unsaved);
  const [picked, setPicked] = useState<ReadonlySet<string>>(
    () => new Set(unsaved.map(({ id }) => id)),
  );
  const [naming, setNaming] = useState<{ document: StoredDocument; open: boolean } | null>(null);
  const answer = useRef<{ named: boolean; reply: (named: boolean) => void }>(null);

  const chosen = left.filter(({ id }) => picked.has(id));
  const drop = (some: readonly StoredDocument[]) => {
    for (const { id } of some) documents.discard(id);
    onDone();
  };
  const refresh = () => setLeft(documents.unsaved(left.map(({ id }) => id)));
  const askName = (document: StoredDocument) =>
    new Promise<boolean>((reply) => {
      answer.current = { named: false, reply };
      onShow(document.id);
      setNaming({ document, open: true });
    });
  const save = async (): Promise<DialogResult> => {
    const failed = chosen.filter(({ state }) => state === "failed");
    const reasons = await Promise.all(failed.map(({ id }) => documents.retry(id)));
    const reason = reasons.find((one) => one !== undefined);
    if (reason !== undefined) {
      refresh();
      return `还有没保存上的：${reason}`;
    }
    for (const document of chosen) {
      if (document.state !== "unnamed" || (await askName(document))) continue;
      refresh();
      return false;
    }
    drop(left.filter((document) => !chosen.includes(document)));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      focusAfterClose={focusAfterClose}
      classNames={{ panel: "w-110" }}
      title={`有 ${left.length} 个文档还没保存`}
      message="不保存的话，这些改动会丢失。"
      onSubmit={save}
      actions={
        <ActionRow
          primary={
            <DialogSubmit disabled={chosen.length === 0}>
              {chosen.length ? `保存 ${chosen.length} 份` : "保存"}
            </DialogSubmit>
          }
          cancel={<DialogClose>取消</DialogClose>}
          other={<DialogClose onClick={() => drop(left)}>不保存</DialogClose>}
        />
      }
    >
      <PickList
        label="要保存哪几份"
        items={left.map(({ id, name, kind, reason }) => ({
          key: id,
          icon: FILE_ICONS[kind],
          name,
          detail: reason ?? "还没起名",
        }))}
        picked={picked}
        onPickedChange={setPicked}
      />
      {naming && (
        <NameDialog
          key={naming.document.id}
          open={naming.open}
          onOpenChange={(next) => !next && setNaming({ ...naming, open: false })}
          onClosed={() => answer.current?.reply(answer.current.named)}
          title={`给“${naming.document.name}”起个名称`}
          initial=""
          taken={documents.get().map(({ name }) => name)}
          onSave={async (name) => {
            const reason = await documents.name(naming.document.id, name);
            if (answer.current) answer.current.named = !reason;
            return reason;
          }}
        />
      )}
    </Dialog>
  );
}

function NameDialog({
  initial,
  taken,
  onSave,
  onDiscard,
  ...rest
}: Omit<DialogProps, "onSubmit" | "actions" | "children"> & {
  initial: string;
  taken: readonly string[];
  /** 没成功时返回原因 */
  onSave: (name: string) => Promise<string | undefined | void>;
  /** 传了就多一个“不保存” */
  onDiscard?: () => void;
}) {
  const [text, setText] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  return (
    <Dialog
      {...rest}
      onSubmit={() => {
        const wrong = nameProblem(text, taken);
        setProblem(wrong);
        return wrong ? false : onSave(text.trim());
      }}
      actions={
        <ActionRow
          primary={<DialogSubmit>保存</DialogSubmit>}
          cancel={<DialogClose>取消</DialogClose>}
          other={onDiscard && <DialogClose onClick={onDiscard}>不保存</DialogClose>}
        />
      }
    >
      <TextField
        ref={input}
        label="名称"
        placeholder="例如 活动安排"
        value={text}
        onValueChange={(next) => {
          setText(next);
          setProblem(undefined);
        }}
        onFocus={({ currentTarget }) => currentTarget.select()}
        error={problem}
      />
    </Dialog>
  );
}
