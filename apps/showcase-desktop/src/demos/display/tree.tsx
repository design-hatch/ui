import { useState } from "react";
import { Eye, EyeOff, FileText, Folder, Image, Square, Type } from "lucide-react";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { Tree, type TreeNode, type TreeProps } from "@ui/desktop/tree";
import { Row } from "../../row";
import { FILES_TREE } from "../../samples/files-list";

const TREE_SAMPLE: readonly TreeNode[] = [
  {
    key: "closed",
    label: "收起的文件夹",
    children: [{ key: "inside", label: "说明.md", icon: FileText }],
  },
  {
    key: "open",
    label: "展开的文件夹",
    children: [{ key: "leaf", label: "文档.md", icon: FileText }],
  },
];
const TREE_ALL: ReadonlySet<string> = new Set(["closed", "open", "leaf"]);

const TREE_STATES: [string, Partial<TreeProps>][] = [
  ["默认", {}],
  ["选中", { selected: TREE_ALL }],
  ["已剪切", { cut: TREE_ALL }],
  ["禁用", { nodes: TREE_SAMPLE.map((node) => ({ ...node, disabled: true })) }],
  [
    "加载中",
    {
      nodes: [{ key: "open", label: "一直在读", lazy: true }],
      onLoad: () => new Promise(() => {}),
    },
  ],
  [
    "没加载出来",
    {
      nodes: [{ key: "open", label: "没有读到", lazy: true }],
      onLoad: () => Promise.reject(new Error("网络中断")),
    },
  ],
];

/** 从 nodes 里拿掉几项，放进 folder */
function treeMove(
  nodes: readonly TreeNode[],
  keys: readonly string[],
  folder: string,
): readonly TreeNode[] {
  const moved: TreeNode[] = [];
  const take = (list: readonly TreeNode[]): TreeNode[] =>
    list.flatMap((node) => {
      if (keys.includes(node.key)) {
        moved.push(node);
        return [];
      }
      return [node.children ? { ...node, children: take(node.children) } : node];
    });
  const left = take(nodes);
  return treeChange(left, folder, (node) => ({
    ...node,
    children: [...(node.children ?? []), ...moved],
  }));
}

/** 换掉其中一项 */
const treeChange = (
  nodes: readonly TreeNode[],
  key: string,
  change: (node: TreeNode) => TreeNode,
): readonly TreeNode[] =>
  nodes.map((node) =>
    node.key === key
      ? change(node)
      : node.children
        ? { ...node, children: treeChange(node.children, key, change) }
        : node,
  );

const treeCard = "h-72 w-60 rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm";

function TreeFiles() {
  const [nodes, setNodes] = useState(FILES_TREE);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["tree-first"]));
  const [said, setSaid] = useState("能改名、能拖进文件夹");
  return (
    <div className="flex flex-col gap-2">
      <ScrollArea className={treeCard} focusable={false}>
        <Tree
          label="文件"
          className="m-2"
          nodes={nodes}
          selected={selected}
          onSelectedChange={setSelected}
          onOpen={(key) => setSaid(`打开了 ${key}`)}
          onRename={(key, name) => {
            if (name === "说明.md") return "已经有同名的文件";
            setNodes((now) => treeChange(now, key, (node) => ({ ...node, label: name })));
            return undefined;
          }}
          onMove={(keys, folder) => {
            setSaid(`移动 ${keys.length} 项到 ${folder}`);
            setNodes((now) => treeMove(now, keys, folder));
          }}
          onDropFiles={(files, folder) => setSaid(`把 ${files.length} 个文件添加到 ${folder}`)}
        />
      </ScrollArea>
      <span role="status" className="w-60 text-ui-sm text-ui-text-secondary">
        {said}
      </span>
    </div>
  );
}

const TREE_LAZY: readonly TreeNode[] = [
  { key: "ok", label: "展开时才读", lazy: true },
  { key: "bad", label: "第一次读不到", lazy: true },
  { key: "none", label: "里面是空的", lazy: true },
];

function TreeLazy() {
  const [nodes, setNodes] = useState(TREE_LAZY);
  const [tried, setTried] = useState(0);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const load = async (key: string) => {
    await new Promise((done) => setTimeout(done, 900));
    if (key === "bad" && tried === 0) {
      setTried(1);
      throw new Error("网络中断");
    }
    setNodes((now) =>
      treeChange(now, key, (node) => ({
        ...node,
        children:
          key === "none"
            ? []
            : [1, 2].map((n) => ({ key: `${key}-${n}`, label: `文件 ${n}.md`, icon: FileText })),
      })),
    );
  };
  return (
    <div className={`${treeCard} p-2`}>
      <Tree
        label="云端的文件"
        nodes={nodes}
        onLoad={load}
        selected={selected}
        onSelectedChange={setSelected}
      />
    </div>
  );
}

const TREE_LAYERS: readonly TreeNode[] = [
  {
    key: "frame",
    label: "首页",
    icon: Square,
    folder: true,
    children: [
      { key: "title", label: "标题", icon: Type },
      { key: "photo", label: "封面", icon: Image },
      {
        key: "bar",
        label: "工具栏",
        icon: Folder,
        children: [{ key: "text", label: "文字", icon: Type }],
      },
    ],
  },
];

function TreeLayers() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["title", "photo"]));
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set(["text"]));
  const flip = (key: string) =>
    setHidden(
      (last) => new Set(last.has(key) ? [...last].filter((one) => one !== key) : [...last, key]),
    );
  return (
    <div className={`${treeCard} p-2`}>
      <Tree
        label="图层"
        multiple
        nodes={TREE_LAYERS}
        selected={selected}
        onSelectedChange={setSelected}
        defaultExpanded={["frame", "bar"]}
        trailing={(node, active) => (
          <button
            type="button"
            aria-label={`隐藏${node.label}`}
            aria-pressed={hidden.has(node.key)}
            // 只有键盘停着的那一行能用 Tab 走到
            tabIndex={active ? 0 : -1}
            onClick={() => flip(node.key)}
            className="flex size-5 items-center justify-center rounded-ui-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
          >
            {hidden.has(node.key) ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      />
    </div>
  );
}

export function TreeDemo() {
  return (
    <>
      <Row label="能操作的">
        <div className="flex flex-wrap items-start gap-6">
          <TreeFiles />
          <TreeLazy />
          <TreeLayers />
        </div>
      </Row>
      <Row label="各种状态">
        {TREE_STATES.map(([label, state]) => (
          <div key={label} className="w-60 rounded-ui-lg bg-ui-bg-surface ground-ui-surface p-2">
            <Tree
              label={label}
              multiple
              nodes={TREE_SAMPLE}
              defaultExpanded={["open"]}
              onSelectedChange={() => {}}
              {...state}
            />
          </div>
        ))}
      </Row>
    </>
  );
}
