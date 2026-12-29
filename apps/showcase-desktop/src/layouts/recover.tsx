import { useId, useState } from "react";
import { ActionRow } from "@/components/ui/action-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { confirm } from "@/components/ui/dialog";
import type { IconComponent } from "@/components/ui/lib";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";
import { fullTime } from "./recent-time";
import { NOT_SENT, type Submit, useSubmit } from "./use-submit";
import { WindowHeading } from "./window-heading";

export type RecoveredFile = {
  id: string;
  name: string;
  icon: IconComponent;
  /** 最后一次自动存下来的时间，例如 2026-12-23 14:26 */
  saved: string;
};

/** recovered 是要恢复的几份，别的丢掉；report 是要不要发错误报告 */
export type RecoverChoice = { recovered: readonly string[]; report: boolean };

/** 上次没有正常退出，打开时先问。默认全部恢复；不恢复的会丢掉，先确认 */
export function Recover({
  files,
  now,
  onSubmit,
}: {
  files: readonly RecoveredFile[];
  now: string;
  /** 成功以后由外面关掉窗口 */
  onSubmit: Submit<RecoverChoice>;
}) {
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const [report, setReport] = useState(true);
  const { status, submit } = useSubmit(async (choice: RecoverChoice) => {
    try {
      const reason = await onSubmit(choice);
      if (reason) toast.error(`没有恢复成功：${reason}`);
      return reason;
    } catch {
      toast.error("没有恢复成功，请检查网络后重试");
      return NOT_SENT;
    }
  });
  const chosen = files.filter(({ id }) => !off.has(id)).map(({ id }) => id);
  const busy = status !== "idle";

  /** 要丢掉几份时先问，没成功时原因写在确认框里 */
  const drop = (count: number, recovered: readonly string[]) =>
    void confirm({
      danger: true,
      title: recovered.length ? `另外 ${count} 份不恢复？` : `不恢复这 ${count} 份内容？`,
      description: "没保存的改动会丢掉，不能找回。",
      primary: {
        label: recovered.length ? `只恢复 ${recovered.length} 份` : "不恢复",
        onClick: () => attempt(() => onSubmit({ recovered, report })),
      },
    });
  const recover = () => {
    const dropped = files.length - chosen.length;
    if (dropped) drop(dropped, chosen);
    else void submit({ recovered: chosen, report });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 p-6">
      <WindowHeading title="上次没有正常退出">
        找到 {files.length} 份没保存的内容，可以恢复到出问题之前。
      </WindowHeading>
      <ScrollArea
        focusable={false}
        className="min-h-0 flex-1 rounded-ui-lg bg-ui-bg-page forced-colors:outline"
      >
        <ul aria-label="没保存的内容" className="flex flex-col p-1">
          {files.map((file) => (
            <FileRow
              key={file.id}
              file={file}
              now={now}
              checked={!off.has(file.id)}
              disabled={busy}
              onCheckedChange={(checked) => {
                const next = new Set(off);
                if (checked) next.delete(file.id);
                else next.add(file.id);
                setOff(next);
              }}
            />
          ))}
        </ul>
      </ScrollArea>
      <Checkbox checked={report} onCheckedChange={setReport} disabled={busy}>
        把错误报告发给我们，不包含文件内容
      </Checkbox>
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="ghost" disabled={busy} onClick={() => drop(files.length, [])}>
          不恢复
        </Button>
        <ActionRow
          className="ml-auto"
          primary={
            <Button disabled={chosen.length === 0} loading={busy} onClick={recover}>
              {chosen.length ? `恢复 ${chosen.length} 份` : "恢复"}
            </Button>
          }
        />
      </div>
    </div>
  );
}

/** 整行都能点。名称很长时换行，不截断：几份只差最后几个字，截掉就分不清了 */
function FileRow({
  file: { name, icon: Icon, saved },
  now,
  checked,
  disabled,
  onCheckedChange,
}: {
  file: RecoveredFile;
  now: string;
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <li>
      <label className="flex cursor-default items-center gap-3 px-3 py-2 text-ui-sm">
        <Checkbox
          aria-labelledby={`${id}name`}
          aria-describedby={`${id}time`}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onCheckedChange}
        />
        <Icon size={16} className="shrink-0 text-ui-text-secondary" />
        <span id={`${id}name`} className="min-w-0 flex-1 font-medium wrap-anywhere">
          {name}
        </span>
        <span id={`${id}time`} className="shrink-0 text-ui-xs text-ui-text-secondary tabular-nums">
          {fullTime(saved, now)}
        </span>
      </label>
    </li>
  );
}
