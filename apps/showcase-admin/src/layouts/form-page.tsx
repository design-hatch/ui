import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { Banner } from "@ui/admin/banner";
import { Button } from "@ui/admin/button";
import { nowTime, today } from "@ui/admin/date";
import { cx, focusOuter } from "@ui/admin/lib";
import { PageHeader } from "@ui/admin/page-header";
import { toast } from "@ui/admin/toast";
import { BackButton } from "../components/back-button";
import { useUnloadWarning } from "./leave-dialog";
import { PageBody } from "./page-body";
import { type SaveResult, useDraft } from "./use-draft";
import type { FormApi } from "./use-form";
import { useHere } from "./use-here";
import { useScreen } from "./use-screen";

/** 新建、编辑一条内容的页面都要接的 */
export type FormPageActions<Form> = {
  /** 存成草稿，自动存的时候也调它 */
  onSaveDraft: (values: Form) => Promise<SaveResult>;
  /** 发布。没成功时返回原因，例如“网络断开了” */
  onPublish: (values: Form) => Promise<string | void>;
  /** 发布成功以后，一般是回到列表。等的时候已经离开这一页的不会调 */
  onPublished: (values: Form) => void;
  onPreview: () => void;
  onBack: () => void;
  /** 有没有还没保存的修改，变了就说一声。换页面时要不要拦，由外面的路由决定，拦下来打开 LeaveDialog */
  onUnsavedChange?: (unsaved: boolean) => void;
  /** 现在，写法是 2026-12-23 14:32。不传就是真的现在 */
  now?: string;
};

/**
 * 整页的表单：预览、存草稿、发布一直停在页头，停下输入会自动存草稿。
 * 发布时检查全部，有错停在第一处，上方写清一共几处、分别是哪些。
 * 手机上存草稿、发布固定在底部，什么时候存的和预览排在最后一张卡片下面
 */
export function FormPage<Form>({
  title,
  form,
  labels,
  savedAt,
  narrow = false,
  bodyRef,
  onSaveDraft,
  onPublish,
  onPublished,
  onPreview,
  onBack,
  onUnsavedChange,
  now = `${today()} ${nowTime()}`,
  children,
}: FormPageActions<Form> & {
  title: string;
  form: FormApi<Form>;
  /** 横幅里写的名称，和字段的标签用同一份 */
  labels: Readonly<Record<keyof Form, string>>;
  /** 打开时草稿是什么时候存的，写法是 2026-12-23 14:32。不传就是有修改还没存 */
  savedAt?: string;
  /** 内容宽 760，居中 */
  narrow?: boolean;
  /** 滚动的那一块，给锚点用 */
  bodyRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const [stage, setStage] = useState<"filling" | "publishing" | "published">("filling");
  const publishing = stage === "publishing";
  /** 正在发布、已经发布了，都不能再改、再点 */
  const locked = stage !== "filling";
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string>();
  const top = useRef<HTMLDivElement>(null);
  const draft = useDraft({
    values: form.values,
    savedAt,
    now,
    onSave: onSaveDraft,
    paused: locked,
  });
  const here = useHere();

  // 发布到一半也不能随便离开
  const unsaved = stage !== "published" && (draft.unsaved || publishing);
  useUnloadWarning(unsaved);
  const report = useRef(onUnsavedChange);
  useEffect(() => {
    report.current = onUnsavedChange;
  });
  useEffect(() => {
    report.current?.(unsaved);
  }, [unsaved]);

  const saveDraft = async () => {
    setSaving(true);
    const done = await draft.save();
    setSaving(false);
    if (done) toast.success("已存为草稿");
    else toast.error("草稿没有存上，内容都还在，请再试一次");
  };
  const publish = async () => {
    setProblem(undefined);
    if (!form.check(undefined, top.current)) return;
    setStage("publishing");
    await draft.settle();
    const reason = await onPublish(form.values).catch(() => "请再试一次");
    if (!here.current) {
      if (reason) toast.error(`“${title}”没有发布成功：${reason}`);
      else toast.success(`“${title}”已经发布了`);
      return;
    }
    if (reason) {
      setStage("filling");
      return setProblem(reason);
    }
    setStage("published");
    // 已经发布了，接着换页面不用再问
    onUnsavedChange?.(false);
    onPublished(form.values);
  };
  useEffect(() => {
    if (problem) top.current?.scrollIntoView({ block: "start" });
  }, [problem]);

  const phone = useScreen() === "phone";
  const size = phone ? "lg" : "md";
  const main = (
    <>
      <Button variant="outline" size={size} loading={saving} disabled={locked} onClick={saveDraft}>
        存草稿
      </Button>
      <Button size={size} loading={publishing} disabled={locked} onClick={publish}>
        发布
      </Button>
    </>
  );
  const saved = locked ? (publishing ? "发布中" : "已发布") : draft.text;
  /** 平时存好了不用念，没存上才说 */
  const unsent = draft.failed && !locked && draft.text;

  const width = narrow && "mx-auto max-w-190";
  const wrong = Object.keys(form.errors) as (keyof Form)[];
  return (
    <PageBody
      ref={bodyRef}
      bottom={phone && main}
      note={unsent}
      header={
        !phone && (
          <div className={cx(width)}>
            <PageHeader
              title={title}
              badge={saved && <span className="text-ui-sm text-ui-text-secondary">{saved}</span>}
              leading={<BackButton onClick={() => !publishing && onBack()} />}
              actions={
                <>
                  <Button variant="outline" disabled={locked} onClick={onPreview}>
                    预览
                  </Button>
                  {main}
                </>
              }
            />
            <span role="status" className="sr-only">
              {unsent}
            </span>
          </div>
        )
      }
    >
      {phone && <PageHeader title={title} />}
      <div
        ref={top}
        inert={locked}
        className={cx("flex scroll-mt-17 flex-col gap-4 max-md:scroll-mt-0 max-md:gap-3", width)}
      >
        {problem && (
          <Banner
            tone="error"
            title={`没有发布成功：${problem}`}
            description="填好的内容都还在，可以再点一次“发布”。"
            onClose={() => setProblem(undefined)}
          />
        )}
        {form.summary && (
          <Banner
            tone="error"
            title={
              <>
                还有 {wrong.length} 处需要修改：
                {wrong.map((key, index) => (
                  <span key={String(key)}>
                    {index > 0 && "、"}
                    <button
                      type="button"
                      onClick={() => form.focus(key)}
                      className={cx("rounded-ui-xs underline-offset-4 hover:underline", focusOuter)}
                    >
                      {labels[key]}
                    </button>
                  </span>
                ))}
              </>
            }
            onClose={form.hideSummary}
          />
        )}
        {children}
        {phone && (
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-ui-sm text-ui-text-secondary">{!unsent && saved}</span>
            <Button variant="ghost" onClick={onPreview}>
              预览
            </Button>
          </div>
        )}
      </div>
    </PageBody>
  );
}
