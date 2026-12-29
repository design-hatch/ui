import { FileText, House, Moon, Plus, Table2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { type CommandGroup, CommandPalette } from "@/components/ui/command-palette";
import { Kbd } from "@/components/ui/kbd";
import { toast } from "@/components/ui/toast";
import { renderLink } from "../../render-link";
import { Row } from "../../row";
import { CONTENTS } from "../../samples/content";

const run = (label: string) => () => toast.text(`执行了“${label}”`);

const GROUPS: readonly CommandGroup[] = [
  {
    label: "最近打开",
    items: [
      { value: "tabs", label: "标签页", icon: Table2, href: "/component/tabs", keywords: "tabs" },
      {
        value: "report",
        label: "季度经营报表",
        description: "报表 · 张三 · 昨天更新",
        icon: FileText,
        keywords: "jidu",
        onSelect: run("季度经营报表"),
      },
    ],
  },
  {
    label: "操作",
    items: [
      { value: "new", label: "新建内容", icon: Plus, shortcut: "c", onSelect: run("新建内容") },
      { value: "import", label: "导入数据", icon: Upload, onSelect: run("导入数据") },
      {
        value: "theme",
        label: "切换到深色",
        icon: Moon,
        shortcut: "mod+shift+l",
        onSelect: run("切换到深色"),
      },
    ],
  },
  { label: "页面", items: [{ value: "home", label: "首页", icon: House, href: "/" }] },
];

export function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [remote, setRemote] = useState(false);
  const [found, setFound] = useState<readonly CommandGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** 假装去接口搜，过一秒回来 */
  const search = (query: string) => {
    clearTimeout(timer.current);
    setLoading(query !== "");
    if (query === "") return setFound([]);
    timer.current = setTimeout(() => {
      setLoading(false);
      const items = CONTENTS.filter(({ name }) => name.includes(query)).slice(0, 20);
      setFound([
        {
          label: "内容",
          items: items.map(({ id, name, owner, updated }) => ({
            value: id,
            label: name,
            description: `${owner} · ${updated}`,
            icon: FileText,
            onSelect: run(name),
          })),
        },
      ]);
    }, 1000);
  };
  return (
    <Row label="打开">
      <Button variant="outline" onClick={() => setOpen(true)}>
        在现成的里面找
      </Button>
      <Kbd keys="mod+j" />
      <Button variant="outline" onClick={() => setRemote(true)}>
        由页面搜，1 秒后回来
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        shortcut="mod+j"
        groups={GROUPS}
        renderLink={renderLink}
      />
      <CommandPalette
        open={remote}
        onOpenChange={setRemote}
        groups={found}
        onSearch={search}
        loading={loading}
        placeholder="搜索内容，例如“报表”"
      />
    </Row>
  );
}
