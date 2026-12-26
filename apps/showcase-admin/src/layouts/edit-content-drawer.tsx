import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Drawer } from "@/components/ui/drawer";
import { NumberField } from "@/components/ui/number-field";
import { toast } from "@/components/ui/toast";
import type { Content } from "../samples/content";
import { CommentsRow, DateFields, NameFields, NoteField } from "./content-fields";
import { BRIEF_RULES, CONTENT_LABELS, type ContentBrief } from "./content-form.ts";
import { Field, useForm } from "./use-form";

const EMPTY: ContentBrief = {
  name: "",
  category: null,
  owner: null,
  start: null,
  end: null,
  amount: null,
  note: "",
  comments: true,
};

/** 列表里没有的几项可能是空的，留给人填 */
const briefOf = (content: Content | undefined): ContentBrief =>
  content
    ? {
        name: content.name,
        category: content.category ?? null,
        owner: content.owner,
        start: content.start ?? null,
        end: content.end ?? null,
        amount: content.amount,
        note: content.note ?? "",
        comments: content.comments ?? true,
      }
    : EMPTY;

/** 在列表里改一条内容，保存后列表里这一行跟着更新 */
export function EditContentDrawer({
  content,
  onClose,
  onSave,
}: {
  /** 正在改哪一条，没有时抽屉是关着的 */
  content: Content | undefined;
  onClose: () => void;
  /** 返回 Promise 时等它完成再关。没成功时返回原因，例如“网络断开了”，写在抽屉里 */
  onSave: (content: Content) => void | string | Promise<void | string>;
}) {
  const form = useForm({ initial: briefOf(content), rules: BRIEF_RULES });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [leaving, setLeaving] = useState(false);

  // 打开、换了一条才重新来过；同一条在后台更新了，正在填的不动。
  // 关的时候什么都不清，离开的动画播完之前里面还留着刚才那一条
  const [opened, setOpened] = useState({ id: content?.id, round: 0 });
  if (content?.id !== opened.id) {
    setOpened({ id: content?.id, round: opened.round + (content ? 1 : 0) });
    if (content) {
      form.reset(briefOf(content));
      setProblem(undefined);
    }
  }

  const changed =
    content !== undefined && JSON.stringify(form.values) !== JSON.stringify(briefOf(content));
  const leave = () => (changed ? setLeaving(true) : onClose());
  const save = async () => {
    setProblem(undefined);
    if (!content || !form.check()) return;
    const { category, owner, start, end, amount, ...others } = form.values;
    // 检查过了，这几项都有值
    if (!category || !owner || !start || !end || amount === null) return;
    setBusy(true);
    let reason: void | string;
    try {
      reason = await onSave({ ...content, ...others, category, owner, start, end, amount });
    } catch {
      reason = "请再试一次";
    }
    setBusy(false);
    if (reason) return setProblem(reason);
    onClose();
    toast.success(`已保存“${others.name.trim()}”`);
  };

  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (problem) top.current?.scrollIntoView({ block: "nearest" });
  }, [problem]);

  return (
    <Drawer
      open={content !== undefined}
      onOpenChange={leave}
      title="编辑内容"
      busy={busy}
      onSubmit={save}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={leave}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            保存
          </Button>
        </>
      }
    >
      <div key={opened.round} ref={top} className="flex scroll-mt-6 flex-col gap-4">
        {problem && (
          <Banner
            tone="error"
            title={`没有保存成功：${problem}`}
            onClose={() => setProblem(undefined)}
          />
        )}
        <NameFields form={form} />
        <DateFields form={form} />
        <Field form={form} name="amount" label={CONTENT_LABELS.amount} required>
          <NumberField
            type="unit"
            prefix="¥"
            unit="元"
            min={0}
            decimals={2}
            value={form.values.amount}
            onValueChange={(amount) => form.set({ amount })}
          />
        </Field>
        <NoteField form={form} />
        <CommentsRow form={form} short />
      </div>
      {/* 写在抽屉里面，才会叠在它上面 */}
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="放弃修改？"
        description="还没有保存，关闭后改过的内容会丢失。"
        cancelLabel="继续编辑"
        confirmLabel="放弃"
        onConfirm={onClose}
      />
    </Drawer>
  );
}
