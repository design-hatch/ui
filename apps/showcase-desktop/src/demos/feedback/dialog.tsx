import { FileText, Sheet } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { ActionRow } from "@ui/desktop/action-row";
import { Button } from "@ui/desktop/button";
import { Checkbox } from "@ui/desktop/checkbox";
import {
  confirm,
  ConfirmHost,
  Dialog,
  DialogClose,
  type DialogProps,
  type DialogResult,
  DialogSubmit,
} from "@ui/desktop/dialog";
import { DropdownMenu, MenuItem } from "@ui/desktop/dropdown-menu";
import { FileLabel } from "@ui/desktop/file-label";
import type { IconComponent } from "@ui/desktop/lib";
import { RadioGroup } from "@ui/desktop/radio";
import { TextField } from "@ui/desktop/text-field";
import { Row } from "../../row";

const dialogWait = (time = 1200) => new Promise<void>((resolve) => setTimeout(resolve, time));

type DialogDemoCase = Omit<DialogProps, "open" | "onOpenChange">;

/** 一个动作和“取消” */
const dialogActions = (submit: ReactNode, other?: ReactNode) => (
  <ActionRow primary={submit} cancel={<DialogClose>取消</DialogClose>} other={other} />
);

const DIALOG_TYPES: [string, DialogDemoCase][] = [
  [
    "单个按钮",
    {
      tone: "info",
      title: "没有连接到网络",
      message: "请检查网络后重试。",
      actions: <ActionRow primary={<DialogSubmit>知道了</DialogSubmit>} />,
    },
  ],
  [
    "确认",
    {
      title: "移到“归档”？",
      message: "归档后不再出现在列表里，可以随时恢复。",
      actions: dialogActions(<DialogSubmit>移到归档</DialogSubmit>),
    },
  ],
  [
    "危险操作",
    {
      tone: "error",
      title: "永久删除 3 个文件？",
      message: "删除后不能恢复。",
      actions: dialogActions(<DialogSubmit variant="danger">永久删除</DialogSubmit>),
    },
  ],
  [
    "保存更改",
    {
      title: "要保存对“项目计划”的更改吗？",
      message: "不保存的话，这次的改动会丢失。",
      actions: dialogActions(<DialogSubmit>保存</DialogSubmit>, <DialogClose>不保存</DialogClose>),
    },
  ],
];

type DialogDemoFile = { key: string; icon: IconComponent; name: string; detail: string };

const DIALOG_UNSAVED: DialogDemoFile[] = [
  { key: "plan", icon: FileText, name: "项目计划", detail: "磁盘空间不够" },
  { key: "meeting", icon: FileText, name: "会议记录", detail: "磁盘空间不够" },
  { key: "budget", icon: Sheet, name: "未命名", detail: "还没起名" },
];

const DIALOG_MANY: DialogDemoFile[] = Array.from({ length: 24 }, (_, index) => ({
  key: String(index),
  icon: FileText,
  name:
    index === 1
      ? `第三季度项目计划和预算的说明${"（给李四看的那一版）".repeat(2)}.docx`
      : `会议记录 ${index + 1}.md`,
  detail: "昨天 18:05",
}));

/** 内容由页面自己放：这里是一张清单，传了 picked 就能一个一个勾 */
function DialogDemoList({
  files,
  picked,
  onPickedChange,
}: {
  files: readonly DialogDemoFile[];
  picked?: ReadonlySet<string>;
  onPickedChange?: (picked: ReadonlySet<string>) => void;
}) {
  const id = useId();
  const toggle = (key: string, on: boolean) => {
    const next = new Set(picked);
    if (on) next.add(key);
    else next.delete(key);
    onPickedChange?.(next);
  };
  const Line = picked ? "label" : "div";
  return (
    <ul className="rounded-ui-md bg-ui-bg-sunken p-1 forced-colors:border">
      {files.map(({ key, icon: Icon, name, detail }) => (
        <li key={key}>
          <Line className="flex min-h-8 cursor-default items-center gap-2 px-2 select-none">
            {picked && (
              <Checkbox
                aria-labelledby={`${id}-${key}`}
                checked={picked.has(key)}
                onCheckedChange={(on) => toggle(key, on)}
              />
            )}
            <Icon size={16} className="shrink-0 text-ui-text-secondary" />
            <span
              id={`${id}-${key}`}
              className="flex min-w-0 flex-1 text-ui-sm text-ui-text-primary"
            >
              <FileLabel name={name} />
            </span>
            <span className="shrink-0 text-ui-xs text-ui-text-secondary">{detail}</span>
          </Line>
        </li>
      ))}
    </ul>
  );
}

const DIALOG_CONTENTS: [string, DialogDemoCase][] = [
  [
    "清单，只给人看",
    {
      classNames: { panel: "w-110" },
      title: "把 24 个文件移到回收站？",
      message: "30 天内可以从回收站找回来。",
      actions: dialogActions(<DialogSubmit>移到回收站</DialogSubmit>),
      children: <DialogDemoList files={DIALOG_MANY} />,
    },
  ],
  [
    "很长的字",
    {
      tone: "error",
      title: `永久删除“${"very-long-file-name-".repeat(5)}.md”？`,
      message: "删除后不能恢复，同步到别的电脑上的那一份也会一起删掉。".repeat(3),
      actions: dialogActions(<DialogSubmit variant="danger">永久删除</DialogSubmit>),
    },
  ],
  [
    "只有标题",
    { title: "退出登录？", actions: dialogActions(<DialogSubmit>退出登录</DialogSubmit>) },
  ],
];

const DIALOG_WAITS: [string, () => Promise<DialogResult>][] = [
  ["等一会儿再关", () => dialogWait()],
  ["没有成功", () => dialogWait().then(() => "没有连接到网络，请检查后重试")],
  [
    "程序出错",
    async () => {
      await dialogWait();
      throw new Error("示例里故意抛出的错误");
    },
  ],
];

/** 一个按钮和它打开的对话框 */
function DialogDemoButton({ label, ...dialog }: DialogDemoCase & { label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog {...dialog} open={open} onOpenChange={setOpen} />
    </>
  );
}

/** 清单里一个一个勾，数字写在按钮上 */
function DialogDemoPick({ label, files }: { label: string; files: readonly DialogDemoFile[] }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setPicked(new Set(files.map(({ key }) => key)));
          setOpen(true);
        }}
      >
        {label}
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        classNames={{ panel: "w-110" }}
        title={`有 ${files.length} 个文档还没保存`}
        message="不保存的话，这些改动会丢失。"
        actions={dialogActions(
          <DialogSubmit disabled={picked.size === 0}>
            {picked.size ? `保存 ${picked.size} 份` : "保存"}
          </DialogSubmit>,
          <DialogClose>不保存</DialogClose>,
        )}
      >
        <DialogDemoList files={files} picked={picked} onPickedChange={setPicked} />
      </Dialog>
    </>
  );
}

/** 先选一个，提交按钮才能点：打开时焦点在第一个选项上 */
function DialogDemoChoose() {
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState<"mine" | "other" | null>(null);
  const [kept, setKept] = useState("还没选");
  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setVersion(null);
          setOpen(true);
        }}
      >
        选一份
      </Button>
      <span className="text-ui-sm text-ui-text-secondary">{kept}</span>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="“项目计划”要留哪一份？"
        message="另一份会移到回收站。"
        onSubmit={() => setKept(version === "mine" ? "留了这台电脑的" : "留了另一份")}
        actions={dialogActions(<DialogSubmit disabled={version === null}>留这一份</DialogSubmit>)}
      >
        <RadioGroup
          label="留哪一份"
          options={[
            { value: "mine", label: "这台电脑上的", description: "今天 14:30，张三" },
            { value: "other", label: "另一份", description: "今天 14:26，李四" },
          ]}
          value={version}
          onValueChange={setVersion}
        />
      </Dialog>
    </>
  );
}

export function DialogDemo() {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [folders, setFolders] = useState(["设计稿", "合同", "照片"]);
  const [answer, setAnswer] = useState("还没问");
  const [outer, setOuter] = useState(false);

  const create = async (data: FormData) => {
    const name = String(data.get("name")).trim();
    if (!name) {
      setError("请输入名称");
      return false;
    }
    await dialogWait(600);
    if (folders.includes(name)) {
      setError(`已经有一个“${name}”了`);
      return false;
    }
    setFolders([...folders, name]);
  };
  const remove = async (name: string) => {
    const agreed = await confirm({
      danger: true,
      title: `永久删除“${name}”？`,
      message: "删除后不能恢复。",
      primary: { label: "永久删除", onClick: () => dialogWait(600) },
    });
    if (agreed) setFolders((all) => all.filter((one) => one !== name));
  };

  return (
    <>
      <Row label="类型">
        {DIALOG_TYPES.map(([label, dialog]) => (
          <DialogDemoButton key={label} label={label} {...dialog} />
        ))}
        <Button
          variant="secondary"
          onClick={() => {
            setError("");
            setCreating(true);
          }}
        >
          带输入
        </Button>
        <Dialog
          open={creating}
          onOpenChange={setCreating}
          title="新建文件夹"
          onSubmit={create}
          actions={dialogActions(<DialogSubmit>创建</DialogSubmit>)}
        >
          <TextField
            label="名称"
            name="name"
            defaultValue="新建文件夹"
            error={error}
            onValueChange={() => setError("")}
          />
        </Dialog>
      </Row>
      <Row label="内容">
        <DialogDemoPick label="清单" files={DIALOG_UNSAVED} />
        <DialogDemoPick label="很长的清单" files={DIALOG_MANY} />
        {DIALOG_CONTENTS.map(([label, dialog]) => (
          <DialogDemoButton key={label} label={label} {...dialog} />
        ))}
        <DialogDemoChoose />
      </Row>
      <Row label="等结果">
        {DIALOG_WAITS.map(([label, onSubmit]) => (
          <DialogDemoButton
            key={label}
            label={label}
            title="移到“归档”？"
            message="归档后不再出现在列表里，可以随时恢复。"
            onSubmit={onSubmit}
            actions={dialogActions(<DialogSubmit>移到归档</DialogSubmit>)}
          />
        ))}
      </Row>
      <Row label="一层套一层">
        <Button variant="secondary" onClick={() => setOuter(true)}>
          打开
        </Button>
        <Dialog
          open={outer}
          onOpenChange={setOuter}
          title="清理空间"
          message="可以先看一下会删掉哪些。"
          actions={<ActionRow primary={<DialogSubmit>关闭</DialogSubmit>} />}
        >
          <DialogDemoButton
            label="清空回收站"
            tone="error"
            title="清空回收站？"
            message="里面的 12 个文件不能恢复。"
            actions={dialogActions(<DialogSubmit variant="danger">清空</DialogSubmit>)}
          />
        </Dialog>
      </Row>
      <Row label="先问一句">
        <Button
          variant="secondary"
          onClick={async () => {
            const agreed = await confirm({
              title: "移到“归档”？",
              message: "归档后不再出现在列表里，可以随时恢复。",
              primary: { label: "移到归档" },
            });
            setAnswer(agreed ? "移到归档" : "取消");
          }}
        >
          问一句
        </Button>
        <span className="text-ui-sm text-ui-text-secondary">回答：{answer}</span>
        {folders.map((name) => (
          <DropdownMenu key={name} width="sm" trigger={<Button variant="secondary">{name}</Button>}>
            <MenuItem danger onSelect={() => void remove(name)}>
              删除
            </MenuItem>
          </DropdownMenu>
        ))}
        <ConfirmHost />
      </Row>
    </>
  );
}
