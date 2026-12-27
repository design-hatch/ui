import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  confirm,
  ConfirmHost,
  Dialog,
  type DialogProps,
  type DialogResult,
} from "@/components/ui/dialog";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { Row } from "../row";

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

const DIALOG_FILES = Array.from({ length: 24 }, (_, index) => `会议记录 ${index + 1}.md`);

const DIALOG_CONTENTS: [string, DialogDemoCase][] = [
  [
    "放列表",
    {
      wide: true,
      title: "24 个文档还没保存",
      description: "不保存的话，这些文档的改动会丢失。",
      primary: { label: "全部保存" },
      other: { label: "不保存" },
      children: (
        <ul className="flex flex-col gap-2 text-ui-sm text-ui-text-primary">
          {DIALOG_FILES.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ),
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
          {/* 文本框写好以后换成 TextField */}
          <label className="flex flex-col gap-1.5 text-ui-sm font-medium">
            名称
            <input
              name="name"
              defaultValue="新建文件夹"
              onChange={() => setError("")}
              className="h-8 rounded-ui-md bg-ui-bg-sunken px-3 font-normal outline-ui-border-focus focus:outline-2"
            />
            {error && <span className="text-ui-xs text-ui-error-text">{error}</span>}
          </label>
        </Dialog>
      </Row>
      <Row label="内容">
        {DIALOG_CONTENTS.map(([label, dialog]) => (
          <DialogDemoButton key={label} label={label} {...dialog} />
        ))}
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
