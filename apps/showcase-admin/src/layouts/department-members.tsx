import { Ellipsis, Plus, Users } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { BulkActionBar } from "@/components/ui/bulk-action-bar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { useFocusKeep } from "@/components/ui/focus-return";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { SelectField } from "@/components/ui/select-field";
import { StatusDot } from "@/components/ui/status-dot";
import { Table, type TableColumn } from "@/components/ui/table";
import { ActionsCell, DateCell, PersonCell } from "@/components/ui/table-cells";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { Tree, type TreeNode } from "@/components/ui/tree";
import { attempt, wait } from "./attempt";
import { ExportDialog, type ExportField, type ExportRequest } from "./export-dialog";
import { EditMemberDialog, MoveMembersDialog } from "./member-dialogs";
import {
  type Department,
  findDepartment,
  matchesPerson,
  type Member,
  MEMBER_ROLES,
  type MemberRole,
  withBelow,
} from "./members";
import { usePaged } from "./use-paged";

const ROLES = [
  { value: "all", label: "全部" },
  ...MEMBER_ROLES.map((role) => ({ value: role, label: role })),
] as const satisfies readonly { value: MemberRole | "all"; label: string }[];

const NONE: ReadonlySet<string> = new Set();
const FIELDS: readonly ExportField[] = [
  { key: "name", label: "姓名" },
  { key: "email", label: "邮箱" },
  { key: "title", label: "职位" },
  { key: "role", label: "角色" },
  { key: "enabled", label: "状态" },
  { key: "joined", label: "加入时间" },
];

/** 部门的树。人数从成员里数，移走一位两边都会变 */
const toNodes = (departments: readonly Department[], members: readonly Member[]): TreeNode[] =>
  departments.map((one) => {
    const ids = new Set(withBelow(one));
    return {
      value: one.id,
      label: one.name,
      icon: one.children ? undefined : Users,
      count: members.filter(({ department }) => ids.has(department)).length,
      children: one.children && toNodes(one.children, members),
    };
  });

/** 左边选部门，右边是它和下级部门的成员。两栏各自滚动，换部门只换右边 */
export function DepartmentMembers({
  departments,
  members: firstMembers,
  department: firstDepartment,
  expanded,
  onImport,
  onInvite,
  onExport,
}: {
  departments: readonly Department[];
  members: readonly Member[];
  /** 打开时看哪个部门 */
  department: string;
  /** 打开时展开着哪些部门，不传时展开到正在看的那个 */
  expanded?: readonly string[];
  onImport: () => void;
  onInvite: () => void;
  /** rows 是选的那个范围里的人，“全部”是正在看的部门 */
  onExport: (request: ExportRequest, rows: readonly Member[]) => Promise<string | undefined>;
}) {
  const [members, setMembers] = useState(firstMembers);
  const [current, setCurrent] = useState(firstDepartment);
  const [typed, setTyped] = useState("");
  const [keyword, setKeyword] = useState("");
  const [role, setRole] = useState<MemberRole | "all">("all");
  const [selected, setSelected] = useState(NONE);
  const [editing, setEditing] = useState<Member>();
  const [moving, setMoving] = useState<readonly Member[]>([]);
  const [removing, setRemoving] = useState<readonly Member[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [exporting, setExporting] = useState(false);

  const table = useRef<HTMLTableElement>(null);
  const body = useRef<HTMLDivElement>(null);
  /** 打开对话框的那个按钮 */
  const from = useRef<Element>(null);
  const keepFocus = useFocusKeep(body, () => table.current);

  const nodes = useMemo(() => toNodes(departments, members), [departments, members]);
  const department = findDepartment(departments, current);
  const inside = useMemo(() => {
    const ids = new Set(department ? withBelow(department) : []);
    return members.filter((member) => ids.has(member.department));
  }, [department, members]);
  const found = inside.filter(
    (member) => (role === "all" || member.role === role) && matchesPerson(member, keyword),
  );
  const { shown, page, pageSize, setPage, setPageSize, scrollKey } = usePaged(
    found,
    JSON.stringify([current, keyword, role]),
  );
  // 移走的、筛掉的不再算勾着，免得动到看不见的人
  const chosen = found.filter(({ id }) => selected.has(id));

  /** 换部门、换条件时，勾选都清掉 */
  const refilter = (change: () => void) => {
    change();
    setSelected(NONE);
  };
  const clear = () =>
    refilter(() => {
      setTyped("");
      setKeyword("");
      setRole("all");
    });
  const replace = (next: Member) =>
    setMembers((before) => before.map((member) => (member.id === next.id ? next : member)));

  const openFrom = (open: () => void) => {
    from.current = document.activeElement;
    open();
  };
  /** 打开对话框的按钮还在就回到它上面；那一行移走了、批量操作栏收起了，就放到表格上 */
  const focusAfterClose = () =>
    from.current?.isConnected && !from.current.closest("[inert]") ? undefined : table.current;

  const askRemove = (targets: readonly Member[]) => {
    setRemoving(targets);
    setConfirming(true);
  };
  const remove = async () => {
    const reason = await attempt(async () => {
      await wait(800);
      const ids = new Set(removing.map(({ id }) => id));
      setMembers((before) => before.filter(({ id }) => !ids.has(id)));
    });
    if (reason) toast.error(`没有移除：${reason}`);
    else toast.success(`已移除 ${removing.length} 位成员`);
    return !reason;
  };
  const move = async (targets: readonly Member[], to: string) => {
    await wait(800);
    const ids = new Set(targets.map(({ id }) => id));
    setMembers((before) =>
      before.map((member) => (ids.has(member.id) ? { ...member, department: to } : member)),
    );
    setSelected(NONE);
    const who = targets.length === 1 ? targets[0]?.name : ` ${targets.length} 位成员`;
    toast.success(`已把${who}移到“${findDepartment(departments, to)?.name}”`);
  };

  const columns: readonly TableColumn<Member>[] = [
    {
      key: "name",
      title: "姓名",
      render: ({ name, email }) => <PersonCell name={name} description={email} />,
    },
    { key: "title", title: "职位", width: 120, render: ({ title }) => title },
    {
      key: "role",
      title: "角色",
      width: 104,
      render: ({ role }) => (
        <Tag size="sm" tone={role === "管理员" ? "brand" : "neutral"}>
          {role}
        </Tag>
      ),
    },
    {
      key: "enabled",
      title: "状态",
      width: 104,
      render: ({ enabled }) => (
        <StatusDot tone={enabled ? "success" : "neutral"}>{enabled ? "启用" : "停用"}</StatusDot>
      ),
    },
    {
      key: "joined",
      title: "加入时间",
      width: 136,
      render: ({ joined }) => <DateCell>{joined}</DateCell>,
    },
    {
      key: "actions",
      title: "操作",
      width: 156,
      render: (member) => (
        <ActionsCell>
          <Button
            variant="ghost"
            size="sm"
            flush
            aria-label={`编辑${member.name}`}
            onClick={() => openFrom(() => setEditing(member))}
          >
            编辑
          </Button>
          <Button
            variant="ghost"
            size="sm"
            flush
            aria-label={`移动${member.name}`}
            onClick={() => openFrom(() => setMoving([member]))}
          >
            移动
          </Button>
          <DropdownMenu
            align="end"
            trigger={<IconButton icon={Ellipsis} size="sm" label={`${member.name}的更多操作`} />}
          >
            <MenuItem
              onSelect={() => {
                replace({ ...member, enabled: !member.enabled });
                toast.success(`已${member.enabled ? "停用" : "启用"}${member.name}`);
              }}
            >
              {member.enabled ? "停用" : "启用"}
            </MenuItem>
            <MenuDivider />
            <MenuItem danger onSelect={() => askRemove([member])}>
              移除
            </MenuItem>
          </DropdownMenu>
        </ActionsCell>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        type="list"
        title="部门和成员"
        actions={
          <>
            <Button variant="outline" onClick={onImport}>
              导入
            </Button>
            <Button variant="outline" onClick={() => setExporting(true)}>
              导出
            </Button>
            <Button icon={Plus} onClick={onInvite}>
              邀请成员
            </Button>
          </>
        }
      />
      {/* 手机上放不下两栏：部门在上面一小块里滚动，下面是成员 */}
      <div className="flex min-h-0 flex-1 max-md:flex-col">
        <div className="flex w-70 shrink-0 flex-col border-r border-ui-border-default p-5 max-md:h-52 max-md:w-full max-md:border-r-0 max-md:border-b max-md:px-6 max-md:py-3">
          <Tree
            aria-label="部门"
            nodes={nodes}
            value={current}
            onValueChange={(next) => refilter(() => setCurrent(next))}
            searchPlaceholder="搜索部门"
            defaultExpanded={expanded}
            className="min-h-0 flex-1"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col max-md:min-h-0">
          <div className="flex h-12 shrink-0 items-center gap-2 border-b border-ui-border-default px-6 max-md:h-auto max-md:flex-wrap max-md:py-2">
            <h2 className="min-w-0 truncate text-ui-lg font-semibold text-ui-text-primary">
              {department?.name}
            </h2>
            <span className="shrink-0 text-ui-sm text-ui-text-secondary">{inside.length} 人</span>
            <SearchField
              placeholder="搜索姓名或邮箱"
              value={typed}
              onValueChange={setTyped}
              onSearch={(next) => refilter(() => setKeyword(next))}
              className="ml-auto w-55 max-md:ml-0 max-md:min-w-0 max-md:flex-1 max-md:basis-40"
            />
            <SelectField
              prefix="角色"
              options={ROLES}
              value={role}
              onValueChange={(next) => refilter(() => setRole(next))}
              className="w-32"
            />
          </div>
          <div ref={body} {...keepFocus} className="flex min-h-0 flex-1 flex-col">
            <Table
              ref={table}
              label={`${department?.name}的成员`}
              columns={columns}
              rows={shown}
              rowKey={({ id }) => id}
              density="lg"
              selection={{ selected, onChange: setSelected, rowLabel: ({ name }) => name }}
              scrollKey={scrollKey}
              empty={
                found.length > 0 ? undefined : inside.length > 0 ? (
                  <EmptyState
                    type="noresult"
                    title="没有符合条件的成员"
                    description="换个条件，或清空筛选后再看。"
                    action={
                      <Button variant="outline" onClick={clear}>
                        清空筛选
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState
                    icon={Users}
                    title="这个部门还没有成员"
                    description="邀请成员加入，或从别的部门移过来。"
                    action={
                      <Button icon={Plus} onClick={onInvite}>
                        邀请成员
                      </Button>
                    }
                  />
                )
              }
              className="flex-1"
            />
          </div>
          {found.length > 0 && (
            <div className="relative shrink-0 border-t border-ui-border-default px-6 py-3">
              <BulkActionBar
                count={chosen.length}
                onClear={() => setSelected(NONE)}
                className="absolute bottom-[calc(100%+17px)] left-1/2 z-20 -translate-x-1/2"
              >
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openFrom(() => setMoving(chosen))}
                >
                  移动
                </Button>
                <Button variant="danger" size="sm" onClick={() => askRemove(chosen)}>
                  移除
                </Button>
              </BulkActionBar>
              <Pagination
                page={page}
                onPageChange={setPage}
                total={found.length}
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
              />
            </div>
          )}
        </div>
      </div>
      <ExportDialog
        open={exporting}
        onOpenChange={setExporting}
        selected={chosen.length}
        found={found.length}
        total={inside.length}
        shown={FIELDS.map(({ key }) => key)}
        fields={FIELDS}
        onExport={(request) =>
          onExport(request, { selected: chosen, found, all: inside }[request.range])
        }
      />
      <EditMemberDialog
        member={editing}
        onClose={() => setEditing(undefined)}
        onSave={async (next) => {
          await wait(800);
          replace(next);
          toast.success(`已保存${next.name}`);
        }}
        focusAfterClose={focusAfterClose}
      />
      <MoveMembersDialog
        members={moving}
        nodes={nodes}
        onClose={() => setMoving([])}
        onMove={move}
        focusAfterClose={focusAfterClose}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        type="danger"
        title={
          removing.length === 1
            ? `移除“${removing[0]?.name}”？`
            : `移除 ${removing.length} 位成员？`
        }
        description="移除后不能再登录，他们创建的内容会留下。"
        confirmLabel="移除"
        onConfirm={remove}
        focusAfterConfirm={table}
      />
    </>
  );
}
