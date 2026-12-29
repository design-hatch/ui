import { Ellipsis, FolderPlus, Pencil, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { toast } from "@/components/ui/toast";
import { Tree, type TreeNode } from "@/components/ui/tree";
import { Row } from "../../row";
import { DEPARTMENT_TREE } from "../../samples/tree";

const PERMISSIONS: readonly TreeNode[] = [
  {
    value: "member",
    label: "成员管理",
    children: [
      { value: "member.read", label: "查看成员" },
      { value: "member.create", label: "新增成员" },
      { value: "member.remove", label: "删除成员" },
    ],
  },
  {
    value: "system",
    label: "系统设置",
    children: [
      { value: "system.read", label: "查看设置" },
      { value: "system.write", label: "修改设置", disabled: true },
    ],
  },
];

const REGIONS: readonly TreeNode[] = [
  { value: "east", label: "华东", lazy: true },
  { value: "south", label: "华南（第一次会失败）", lazy: true },
];
const CITIES: Record<string, string[]> = {
  east: ["上海", "杭州", "南京"],
  south: ["广州", "深圳"],
};

const without = (nodes: readonly TreeNode[], value: string): TreeNode[] =>
  nodes
    .filter((node) => node.value !== value)
    .map((node) => ({
      ...node,
      ...(node.children && { children: without(node.children, value) }),
    }));

export function TreeDemo() {
  const [department, setDepartment] = useState<string | null>("design");
  const [permissions, setPermissions] = useState<string[]>(["member.read", "member.create"]);
  return (
    <>
      <Row label="单选">
        <Tree
          aria-label="部门"
          nodes={DEPARTMENT_TREE}
          value={department}
          onValueChange={setDepartment}
          className="w-65"
        />
      </Row>
      <Row label="勾选">
        <Tree
          multiple
          aria-label="权限"
          nodes={PERMISSIONS}
          value={permissions}
          onValueChange={setPermissions}
          className="w-65"
        />
        <span className="text-ui-sm text-ui-text-secondary">
          已选：{permissions.join("、") || "没有"}
        </span>
      </Row>
      <Row label="带搜索、操作">
        <WithActions />
      </Row>
      <Row label="展开时读取">
        <Lazy />
      </Row>
    </>
  );
}

function WithActions() {
  const [nodes, setNodes] = useState(DEPARTMENT_TREE);
  const [value, setValue] = useState<string | null>(null);
  const [removing, setRemoving] = useState<TreeNode | null>(null);
  const [asking, setAsking] = useState(false);
  const current = useRef<HTMLElement>(null);
  return (
    <>
      <Tree
        ref={current}
        aria-label="部门"
        searchPlaceholder="搜索部门"
        nodes={nodes}
        value={value}
        onValueChange={setValue}
        defaultExpanded="all"
        actions={(node) => (
          <DropdownMenu
            width="sm"
            trigger={
              <IconButton
                icon={Ellipsis}
                label={`${node.label}的更多操作`}
                size="sm"
                tooltip={false}
              />
            }
          >
            <MenuItem icon={FolderPlus} onSelect={() => toast.text("新建下级部门")}>
              新建下级
            </MenuItem>
            <MenuItem icon={Pencil} onSelect={() => toast.text("修改名称")}>
              改名
            </MenuItem>
            <MenuDivider />
            <MenuItem
              icon={Trash2}
              danger
              onSelect={() => {
                setRemoving(node);
                setAsking(true);
              }}
            >
              删除
            </MenuItem>
          </DropdownMenu>
        )}
        className="h-70 w-70"
      />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        type="danger"
        title={`删除“${removing?.label ?? ""}”？`}
        description="下级部门会一起删除，不能恢复。"
        confirmLabel="删除"
        focusAfterConfirm={current}
        onConfirm={() => {
          if (removing) setNodes((all) => without(all, removing.value));
          setAsking(false);
        }}
      />
    </>
  );
}

function Lazy() {
  const [nodes, setNodes] = useState(REGIONS);
  const [value, setValue] = useState<string[]>([]);
  const failed = useRef(false);
  const load = async (region: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (region === "south" && !failed.current) {
      failed.current = true;
      throw new Error("第一次故意失败");
    }
    setNodes((all) =>
      all.map((node) =>
        node.value === region
          ? { ...node, children: CITIES[region]?.map((city) => ({ value: city, label: city })) }
          : node,
      ),
    );
  };
  return (
    <>
      <Tree
        multiple
        aria-label="城市"
        nodes={nodes}
        value={value}
        onValueChange={setValue}
        onLoad={load}
        className="w-65"
      />
      <span className="text-ui-sm text-ui-text-secondary">已选：{value.join("、") || "没有"}</span>
    </>
  );
}
