import { FileText, Sheet } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  confirm,
  ConfirmHost,
  Dialog,
  DialogCompare,
  DialogList,
  type DialogListItem,
  type DialogProps,
  type DialogResult,
  type DialogVersion,
} from "@/components/ui/dialog";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { TextField } from "@/components/ui/text-field";
import { Row } from "../../row";

const dialogWait = (time = 1200) => new Promise<void>((resolve) => setTimeout(resolve, time));

type DialogDemoCase = Omit<DialogProps, "open" | "onOpenChange">;

const DIALOG_TYPES: [string, DialogDemoCase][] = [
  [
    "单个按钮",
    {
      tone: "info",
      title: "没有连接到网络",
      description: "请检查网络后重试。",
      primary: { label: "知道了" },
      cancel: null,
    },
  ],
  [
    "确认",
    {
      title: "移到“归档”？",
      description: "归档后不再出现在列表里，可以随时恢复。",
      primary: { label: "移到归档" },
    },
  ],
  [
    "危险操作",
    {
      danger: true,
      title: "永久删除 3 个文件？",
      description: "删除后不能恢复。",
      primary: { label: "永久删除" },
    },
  ],
  [
    "保存更改",
    {
      title: "要保存对“项目计划”的更改吗？",
      description: "不保存的话，这次的改动会丢失。",
      primary: { label: "保存" },
      other: { label: "不保存" },
    },
  ],
];

type DialogDemoFile = DialogListItem & { key: string };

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

const DIALOG_VERSIONS = [
  {
    value: "mine",
    source: "这台电脑",
    tag: "最新",
    title: "今天 14:30",
    lines: ["张三 · 2.4 MB"],
  },
  { value: "other", source: "另一份", title: "今天 14:26", lines: ["李四 · 2.3 MB"] },
] as const satisfies readonly DialogVersion[];

const DIALOG_CONTENTS: [string, DialogDemoCase][] = [
  [
    "清单，只给人看",
    {
      wide: true,
      title: "把 24 个文件移到回收站？",
      description: "30 天内可以从回收站找回来。",
      primary: { label: "移到回收站" },
      children: <DialogList items={DIALOG_MANY} />,
    },
  ],
  [
    "对比",
    {
      wide: true,
      title: "“项目计划”有两个不同的版本",
      description: "保留两份时，会多出一个名字带“副本”的文件。",
      primary: { label: "保留两份" },
      cancel: { label: "用最新的" },
      children: <DialogCompare versions={DIALOG_VERSIONS} />,
    },
  ],
  [
    "很长的字",
    {
      danger: true,
      title: `永久删除“${"very-long-file-name-".repeat(5)}.md”？`,
      description: "删除后不能恢复，同步到别的电脑上的那一份也会一起删掉。".repeat(3),
      primary: { label: "永久删除" },
    },
  ],
  ["只有标题", { title: "退出登录？", primary: { label: "退出登录" } }],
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
      <Button variant="elevated" onClick={() => setOpen(true)}>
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
        variant="elevated"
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
        wide
        title={`有 ${files.length} 个文档还没保存`}
        description="不保存的话，这些改动会丢失。"
        primary={{
          label: picked.size ? `保存 ${picked.size} 份` : "保存",
          disabled: picked.size === 0,
        }}
        other={{ label: "不保存" }}
      >
        <DialogList label="要保存哪几份" items={files} picked={picked} onPickedChange={setPicked} />
      </Dialog>
    </>
  );
}

/** 对比的两份里选一份 */
function DialogDemoChoose() {
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState<"mine" | "other" | null>(null);
  const [kept, setKept] = useState("还没选");
  return (
    <>
      <Button
        variant="elevated"
        onClick={() => {
          setVersion(null);
          setOpen(true);
        }}
      >
        对比，选一份
      </Button>
      <span className="text-ui-sm text-ui-text-secondary">{kept}</span>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        wide
        title="“项目计划”要留哪一份？"
        description="另一份会移到回收站。"
        primary={{
          label: "留这一份",
          disabled: version === null,
          onClick: () => setKept(version === "mine" ? "留了这台电脑的" : "留了另一份"),
        }}
      >
        <DialogCompare
          label="留哪一份"
          versions={DIALOG_VERSIONS}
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
      description: "删除后不能恢复。",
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
          variant="elevated"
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
          primary={{ label: "创建", onClick: create }}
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
        {DIALOG_WAITS.map(([label, onClick]) => (
          <DialogDemoButton
            key={label}
            label={label}
            title="移到“归档”？"
            description="归档后不再出现在列表里，可以随时恢复。"
            primary={{ label: "移到归档", onClick }}
          />
        ))}
      </Row>
      <Row label="一层套一层">
        <Button variant="elevated" onClick={() => setOuter(true)}>
          打开
        </Button>
        <Dialog
          open={outer}
          onOpenChange={setOuter}
          title="清理空间"
          description="可以先看一下会删掉哪些。"
          primary={{ label: "关闭" }}
          cancel={null}
        >
          <DialogDemoButton
            label="清空回收站"
            danger
            title="清空回收站？"
            description="里面的 12 个文件不能恢复。"
            primary={{ label: "清空" }}
          />
        </Dialog>
      </Row>
      <Row label="先问一句">
        <Button
          variant="elevated"
          onClick={async () => {
            const agreed = await confirm({
              title: "移到“归档”？",
              description: "归档后不再出现在列表里，可以随时恢复。",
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
