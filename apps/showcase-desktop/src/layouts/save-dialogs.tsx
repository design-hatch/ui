import { useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/text-field";
import type { Documents, StoredDocument } from "./document-store";
import { nameProblem } from "./documents";

/**
 * 要先问一句的几种情形，都由编辑器打开。
 * failed：要关，可是没保存上。unnamed：要关，还没起过名。name：⌘S 时还没起过名。copy：另存为
 */
export type Asking = {
  why: "failed" | "unnamed" | "name" | "copy";
  /** 问的时候是什么样。之后重试又变了，写着的话不跟着变 */
  document: StoredDocument;
};

/** 关掉没保存上的文档、给新文档起名、另存为 */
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
  onClose: (id: string) => void;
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
  const { id, name, reason, savedAt } = document;
  const discard = {
    label: "不保存",
    onClick: () => {
      documents.discard(id);
      onClose(id);
    },
  };
  if (why === "failed")
    return (
      <Dialog
        {...common}
        title={`“${name}”没能保存`}
        description={`${reason}。现在关闭的话，${savedAt} 以后的改动会丢失。`}
        primary={{
          label: "重试",
          onClick: async () => {
            const again = await documents.retry(id);
            if (!again) onClose(id);
            return again;
          },
        }}
        other={discard}
      />
    );
  return (
    <NameDialog
      key={`${why} ${id}`}
      {...common}
      title={{ unnamed: `要保存“${name}”吗？`, name: "保存文档", copy: "另存为" }[why]}
      description={why === "unnamed" ? "不保存的话，写的内容会丢失。" : undefined}
      other={why === "unnamed" ? discard : undefined}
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
        if (!failed && why === "unnamed") onClose(id);
        return failed;
      }}
    />
  );
}

function NameDialog({
  initial,
  taken,
  onSave,
  ...rest
}: Omit<Parameters<typeof Dialog>[0], "primary" | "children"> & {
  initial: string;
  taken: readonly string[];
  /** 没成功时返回原因 */
  onSave: (name: string) => Promise<string | undefined | void>;
}) {
  const [text, setText] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  return (
    <Dialog
      {...rest}
      primary={{
        label: "保存",
        onClick: () => {
          const wrong = nameProblem(text, taken);
          setProblem(wrong);
          return wrong ? false : onSave(text.trim());
        },
      }}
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
