import { UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { DropdownMenu, MenuChoices } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { useFocusKeep } from "@/components/ui/focus-return";
import { FormItem } from "@/components/ui/form-item";
import { MultiSelect } from "@/components/ui/multi-select";
import { Pagination } from "@/components/ui/pagination";
import { Popconfirm } from "@/components/ui/popconfirm";
import { SearchField } from "@/components/ui/search-field";
import { SelectField } from "@/components/ui/select-field";
import { Table, type TableColumn } from "@/components/ui/table";
import { ActionsCell, DateCell, PersonCell } from "@/components/ui/table-cells";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { attempt, type Request, wait } from "./attempt";
import { useLeaveGuard } from "./leave-dialog";
import { matchesPerson } from "./members";
import { usePaged } from "./use-paged";

export const PERMISSIONS = ["可管理", "可编辑", "可查看"] as const;
export type Permission = (typeof PERMISSIONS)[number];

/** 能加进来的人 */
export type Person = { id: string; name: string; email: string; department: string };
export type DetailMember = Person & {
  permission: Permission;
  /** 哪天加入的 */
  joined: string;
};

const CHOICES = PERMISSIONS.map((one) => ({ value: one, label: one }));
/** 条件拼成的字符串，变了就回到第 1 页 */
const queryOf = (keyword: string, permission: Permission | "all") =>
  JSON.stringify([keyword, permission]);
const FILTERS = [{ value: "all", label: "全部" }, ...CHOICES] as const;

/** 成员的数据和条件。放在标签页外面，切走再回来时搜索、筛选和页码都还在 */
export function useDetailMembers(initial: readonly DetailMember[]) {
  const [members, setMembers] = useState(initial);
  const [typed, setTyped] = useState("");
  const [keyword, setKeyword] = useState("");
  const [permission, setPermission] = useState<Permission | "all">("all");
  const found = members.filter(
    (member) =>
      (permission === "all" || member.permission === permission) && matchesPerson(member, keyword),
  );
  const paged = usePaged(found, queryOf(keyword, permission), 6);
  /** 点了移除、接口还没回来的几位。马上就不在了，不能再算他们能管理 */
  const removing = useRef(new Set<string>());
  const clear = () => {
    setTyped("");
    setKeyword("");
    setPermission("all");
  };
  return {
    members,
    setMembers,
    found,
    paged,
    typed,
    setTyped,
    /** 输入停顿后才换成新的 */
    keyword,
    setKeyword,
    permission,
    setPermission,
    clear,
    removing,
  };
}

/** 至少留一位能管理的，不然以后谁也改不了 */
const isLastManager = (members: readonly DetailMember[], { id, permission }: DetailMember) =>
  permission === "可管理" &&
  !members.some((other) => other.id !== id && other.permission === "可管理");

/** 一条内容的成员：搜索、按权限筛选、改权限、移除、添加 */
export function DetailMembers({
  model,
  people,
  today,
}: {
  model: ReturnType<typeof useDetailMembers>;
  /** 整个组织的人，已经在里面的不再列出来 */
  people: readonly Person[];
  today: string;
}) {
  const { members, setMembers, found, paged, removing } = model;
  const [adding, setAdding] = useState(false);
  const table = useRef<HTMLTableElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const keepFocus = useFocusKeep(body, () => table.current);

  // 搜索框里刚打了字、还没到点就切走的，回来时补上
  useEffect(() => {
    if (model.typed !== model.keyword) model.setKeyword(model.typed);
    // 只在切回来的这一刻看一次
  }, []);

  const staying = () => members.filter(({ id }) => !removing.current.has(id));
  const setPermission = (member: DetailMember, permission: Permission) => {
    if (permission === member.permission) return;
    if (isLastManager(staying(), member)) {
      toast.error("至少要有一位成员可管理，先给别人这个权限");
      return;
    }
    setMembers((before) =>
      before.map((one) => (one.id === member.id ? { ...one, permission } : one)),
    );
    toast.success(`${member.name}的权限已改成“${permission}”`);
  };
  const remove = async (member: DetailMember) => {
    if (isLastManager(staying(), member)) {
      toast.error("至少要有一位成员可管理，先给别人这个权限");
      return false;
    }
    removing.current.add(member.id);
    const reason = await attempt(() => wait(600));
    removing.current.delete(member.id);
    if (reason) {
      toast.error(`没有移除：${reason}`);
      return false;
    }
    setMembers((before) => before.filter(({ id }) => id !== member.id));
    toast.success(`已移除${member.name}`);
  };
  const add = async (ids: readonly string[], permission: Permission) => {
    await wait(800);
    const added = people
      .filter(({ id }) => ids.includes(id))
      .map((person) => ({ ...person, permission, joined: today }));
    setMembers((before) => [...before, ...added]);
    // 按加入的先后排，新来的在最后一页。先去掉条件，免得加了却看不到
    model.clear();
    paged.showLast(members.length + added.length, queryOf("", "all"));
    toast.success(`已添加 ${added.length} 位成员`);
  };

  const columns: readonly TableColumn<DetailMember>[] = [
    {
      key: "name",
      title: "姓名",
      render: ({ name, email }) => <PersonCell name={name} description={email} />,
    },
    { key: "department", title: "部门", width: 136, render: ({ department }) => department },
    {
      key: "permission",
      title: "权限",
      width: 136,
      render: ({ permission }) => (
        <Tag size="sm" tone={permission === "可管理" ? "brand" : "neutral"}>
          {permission}
        </Tag>
      ),
    },
    {
      key: "joined",
      title: "加入时间",
      width: 168,
      render: ({ joined }) => <DateCell>{joined}</DateCell>,
    },
    {
      key: "actions",
      title: "操作",
      width: 160,
      render: (member) => (
        <ActionsCell>
          <DropdownMenu
            align="end"
            trigger={
              <Button variant="ghost" size="sm" flush aria-label={`改${member.name}的权限`}>
                改权限
              </Button>
            }
          >
            <MenuChoices
              options={CHOICES}
              value={member.permission}
              onValueChange={(next) => setPermission(member, next)}
            />
          </DropdownMenu>
          <Popconfirm
            align="end"
            trigger={
              <Button variant="ghost" size="sm" flush aria-label={`移除${member.name}`}>
                移除
              </Button>
            }
            title={`移除${member.name}？`}
            description="移除后不能再打开这条内容，写过的评论会留下。"
            confirmLabel="移除"
            onConfirm={() => remove(member)}
            focusAfterConfirm={table}
          />
        </ActionsCell>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          placeholder="搜索姓名或邮箱"
          value={model.typed}
          onValueChange={model.setTyped}
          onSearch={model.setKeyword}
          className="min-w-40 flex-1 md:max-w-60"
        />
        <SelectField
          prefix="权限"
          options={FILTERS}
          value={model.permission}
          onValueChange={model.setPermission}
          className="w-34"
        />
        <Button
          variant="outline"
          icon={UserPlus}
          onClick={() => setAdding(true)}
          className="ml-auto"
        >
          添加成员
        </Button>
      </div>
      <div ref={body} {...keepFocus}>
        <Table
          ref={table}
          label="成员"
          framed
          density="lg"
          columns={columns}
          rows={paged.shown}
          rowKey={({ id }) => id}
          empty={
            found.length === 0 && (
              <EmptyState
                type="noresult"
                title="没有符合条件的成员"
                description="换个条件，或清空筛选后再看。"
                action={
                  <Button variant="outline" onClick={model.clear}>
                    清空筛选
                  </Button>
                }
              />
            )
          }
          footer={
            found.length > 0 && (
              <Pagination
                page={paged.page}
                onPageChange={paged.setPage}
                total={found.length}
                pageSize={paged.pageSize}
                onPageSizeChange={paged.setPageSize}
                pageSizes={[6, 12, 24]}
              />
            )
          }
        />
      </div>
      <AddMembersDialog
        open={adding}
        onClose={() => setAdding(false)}
        people={people.filter(({ id }) => !members.some((member) => member.id === id))}
        onAdd={add}
      />
    </div>
  );
}

function AddMembersDialog({
  open,
  onClose,
  people,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  people: readonly Person[];
  onAdd: Request<[ids: readonly string[], permission: Permission]>;
}) {
  const [ids, setIds] = useState<readonly string[]>([]);
  const [permission, setPermission] = useState<Permission>("可查看");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const close = () => {
    onClose();
    setIds([]);
    setPermission("可查看");
    setError(undefined);
  };
  const { leave, guard } = useLeaveGuard(ids.length > 0, close);
  const submit = async () => {
    if (busy) return;
    if (ids.length === 0) return setError("请选择要添加的人");
    setBusy(true);
    const reason = await attempt(() => onAdd(ids, permission));
    setBusy(false);
    if (reason) setError(reason);
    else close();
  };
  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title="添加成员"
      busy={busy}
      onSubmit={submit}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={leave}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            添加
          </Button>
        </>
      }
    >
      <FormItem label="成员" required error={error}>
        <MultiSelect
          options={people.map(({ id, name, email }) => ({
            value: id,
            label: name,
            description: email,
          }))}
          value={ids}
          onValueChange={(next) => {
            setIds(next);
            setError(undefined);
          }}
          placeholder="选择成员"
          disabled={busy}
        />
      </FormItem>
      <FormItem label="权限" required>
        <SelectField
          options={CHOICES}
          value={permission}
          onValueChange={setPermission}
          disabled={busy}
        />
      </FormItem>
      {guard}
    </Dialog>
  );
}
