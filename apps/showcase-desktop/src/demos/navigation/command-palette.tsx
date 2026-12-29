import { FilePlus, Search, Settings, TriangleAlert } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  type CommandGroup,
  type CommandItem,
  CommandPalette,
  type CommandPaletteProps,
} from "@/components/ui/command-palette";
import { confirm, ConfirmHost } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/text-field";
import { Row } from "../../row";
import { EDITOR_COMMANDS, EDITOR_FILES, EDITOR_SETTINGS } from "../../samples/editor-commands";

/** 模拟到云端去搜，写“断网”时搜不成 */
function useCommandCloud(done: (item: CommandItem) => () => void) {
  const [state, setState] = useState<Pick<CommandPaletteProps, "loading" | "error" | "groups">>({
    groups: [],
  });
  const turn = useRef(0);
  const onSearch = (query: string) => {
    const mine = ++turn.current;
    if (query === "") return setState({ groups: [] });
    setState(({ groups }) => ({ groups, loading: true }));
    setTimeout(() => {
      // 后面又写了别的，这次的不要了
      if (mine !== turn.current) return;
      if (query === "断网")
        return setState({ groups: [], error: "没有连上网络，搜不了云端的文件" });
      const items = EDITOR_FILES.filter(({ label }) => label.includes(query));
      setState({
        groups: [
          { label: "云端的文件", items: items.map((item) => ({ ...item, onSelect: done(item) })) },
        ],
      });
    }, 900);
  };
  return { ...state, onSearch };
}

export function CommandPaletteDemo() {
  const [open, setOpen] = useState<"all" | "cloud" | "many" | null>(null);
  const [last, setLast] = useState("还没执行");
  const [recent, setRecent] = useState(["plan", "new", "settings"]);
  const find = useRef<HTMLInputElement>(null);

  const done =
    ({ value, label, onSelect }: CommandItem) =>
    () => {
      setLast(label);
      setRecent((now) => [value, ...now.filter((other) => other !== value)].slice(0, 3));
      onSelect?.();
    };
  const ready = (label: string, items: readonly CommandItem[]): CommandGroup => ({
    label,
    items: items.map((item) => ({ ...item, onSelect: done(item) })),
  });
  const all = [
    ready("文件", EDITOR_FILES),
    ready("命令", [
      {
        value: "new",
        label: "新建文档",
        icon: FilePlus,
        shortcut: "mod+n",
        keywords: "xinjianwendang xjwd",
      },
      ...EDITOR_COMMANDS,
      {
        value: "find",
        label: "在文档里查找",
        icon: Search,
        shortcut: "mod+f",
        keywords: "chazhao cz",
        onSelect: () => find.current?.focus(),
      },
      {
        value: "clear",
        label: "清空回收站…",
        icon: TriangleAlert,
        keywords: "qingkong qk",
        onSelect: () =>
          void confirm({ title: "清空回收站？", danger: true, primary: { label: "清空" } }),
      },
      {
        value: "settings",
        label: "偏好设置",
        icon: Settings,
        shortcut: "mod+,",
        keywords: "pianhaoshezhi phsz",
      },
    ]),
    ready("设置", EDITOR_SETTINGS),
  ];
  const every = all.flatMap(({ items }) => items);
  const used = recent.flatMap((value) => every.filter((item) => item.value === value));
  const cloud = useCommandCloud(done);
  const close = () => setOpen(null);
  return (
    <>
      <Row label="命令面板">
        <Button variant="elevated" onClick={() => setOpen("all")}>
          打开命令面板
        </Button>
        <Button variant="elevated" onClick={() => setOpen("cloud")}>
          到云端去搜
        </Button>
        <Button variant="elevated" onClick={() => setOpen("many")}>
          很多条
        </Button>
        <span className="text-ui-sm text-ui-text-secondary">刚才执行：{last}</span>
      </Row>
      <Row label="试焦点">
        <TextField ref={find} label="在文档里查找" className="w-60" on="page" />
      </Row>
      <CommandPalette
        open={open === "all"}
        onOpenChange={(next) => setOpen(next ? "all" : null)}
        shortcut="mod+shift+p"
        groups={[{ label: "最近使用", items: used }]}
        all={all}
        emptyHint="换个说法试试，或者新建一个文档"
      />
      <CommandPalette
        {...cloud}
        open={open === "cloud"}
        onOpenChange={close}
        placeholder="搜索云端的文件"
      />
      <CommandPalette
        open={open === "many"}
        onOpenChange={close}
        groups={[
          {
            label: "全部文件",
            items: Array.from({ length: 60 }, (_, index) => ({
              value: `file-${index}`,
              label: `第 ${index + 1} 份记录.md`,
              detail: "会议记录",
              icon: FilePlus,
              onSelect: () => setLast(`第 ${index + 1} 份记录.md`),
            })),
          },
          ...all,
        ]}
      />
      <ConfirmHost />
    </>
  );
}
