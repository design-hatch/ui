import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import type { Rules } from "./form-check.ts";
import { SettingRow } from "./setting-row";
import { type FormApi, useForm } from "./use-form";
import { useHere } from "./use-here";

const trimmed = <Form extends object>(values: Form): Form =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim() : value,
    ]),
  ) as Form;

/** 有输入框的卡片：单独保存，点了“保存”才生效，“取消”回到上次保存的 */
export function SaveCard<Form extends object>({
  title,
  saved,
  rules,
  saveLabel = "保存",
  doneText = `已保存“${title}”`,
  once = false,
  onSave,
  onDirtyChange,
  children,
}: {
  title: string;
  /** 上次保存的 */
  saved: Form;
  /** 写在组件外面，按页面上的先后 */
  rules: Rules<Form>;
  saveLabel?: string;
  /** 成功以后提示什么 */
  doneText?: string;
  /** 做完就清空，不留着填过的，例如修改密码 */
  once?: boolean;
  onSave: Request<[values: Form]>;
  /** 有没有还没保存的修改。传 useState 的 set，不要每次换一个 */
  onDirtyChange: (dirty: boolean) => void;
  children: (form: FormApi<Form>) => ReactNode;
}) {
  const form = useForm({ initial: saved, rules });
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const box = useRef<HTMLFormElement>(null);
  const here = useHere();
  const dirty = JSON.stringify(form.values) !== JSON.stringify(saved);
  // 保存还没回来就切走又切回来，框里是保存前的。没有改过就跟着换成新的，改过的留着
  const from = useRef(saved);
  useEffect(() => {
    const before = JSON.stringify(from.current);
    if (before === JSON.stringify(saved)) return;
    from.current = saved;
    if (JSON.stringify(form.values) === before) form.reset(saved);
  });
  // 已经交给接口的，离开也会存好，不用拦
  const unsaved = dirty && !busy;
  useEffect(() => {
    onDirtyChange(unsaved);
    return () => onDirtyChange(false);
  }, [unsaved, onDirtyChange]);

  const submit = async () => {
    if (busy) return;
    if (!dirty && !once) return toast.text("没有要保存的修改");
    if (!form.check()) return;
    const values = once ? form.values : trimmed(form.values);
    const focused = document.activeElement as HTMLElement | null;
    setBusy(true);
    setFailure(undefined);
    const reason = await attempt(() => onSave(values));
    if (!here.current) {
      if (reason) toast.error(`“${title}”没有保存：${reason}`);
      else toast.success(doneText);
      return;
    }
    // 等的时候不能改，在输入框里按回车的，焦点会丢，做完放回去
    flushSync(() => {
      setBusy(false);
      setFailure(reason);
      if (!reason) form.reset(once ? saved : values);
    });
    if (document.activeElement === document.body && box.current?.contains(focused))
      focused?.focus();
    if (!reason) toast.success(doneText);
  };
  const cancel = () => {
    if (!dirty) return toast.text("没有修改，不用取消");
    form.reset(saved);
    setFailure(undefined);
  };
  return (
    <form
      ref={box}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <Card
        title={title}
        footer={
          <>
            <Button type="button" variant="outline" disabled={busy} onClick={cancel}>
              取消
            </Button>
            <Button type="submit" loading={busy}>
              {saveLabel}
            </Button>
          </>
        }
      >
        {failure && <Banner tone="error" title={`没有保存：${failure}`} />}
        <div inert={busy} className="flex flex-col gap-4">
          {children(form)}
        </div>
      </Card>
    </form>
  );
}

/** 立即生效的开关：等接口时不能再点，没成功就拨回去，说明原因 */
export function InstantRow({
  label,
  description,
  checked,
  onSave,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onSave: Request<[checked: boolean]>;
}) {
  /** 正要改成什么。没有在等的时候是空的，照保存的显示 */
  const [trying, setTrying] = useState<boolean>();
  const change = async (next: boolean) => {
    if (trying !== undefined) return;
    setTrying(next);
    const reason = await attempt(() => onSave(next));
    setTrying(undefined);
    if (reason) toast.error(`“${label}”没有${next ? "打开" : "关闭"}：${reason}`);
    else toast.success(`已${next ? "打开" : "关闭"}“${label}”`);
  };
  return (
    <SettingRow
      label={label}
      description={description}
      checked={trying ?? checked}
      loading={trying !== undefined}
      onCheckedChange={change}
    />
  );
}

/** 卡片里几行设置之间的距离 */
export const SettingRows = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-5">{children}</div>
);

/** 一行设置，右边不是开关：按钮、标签 */
export const ActionRow = ({
  title,
  description,
  children,
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex items-center gap-4">
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <p className="text-ui-md font-medium text-ui-text-primary">{title}</p>
      <p className="text-ui-sm text-ui-text-secondary">{description}</p>
    </div>
    {children}
  </div>
);
