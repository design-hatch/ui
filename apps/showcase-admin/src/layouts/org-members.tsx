import { Ellipsis, Plus, Users } from "lucide-react";
import { useRef, useState } from "react";
import { BulkActionBar } from "@/components/ui/bulk-action-bar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, type ConfirmDialogProps } from "@/components/ui/confirm-dialog";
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
import { TableToolbar } from "@/components/ui/table-toolbar";
import { Tabs } from "@/components/ui/tabs";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { dayText } from "./day-text.ts";
import { ExportDialog, type ExportField, type ExportRequest } from "./export-dialog";
import { type Invite, InviteDialog, type InviteLink } from "./invite-dialog";
import { EditPersonDialog } from "./member-dialogs";
import {
  ADMIN,
  ANY,
  calledOf,
  isShown,
  leavingError,
  matchesFilter,
  NO_FILTER,
  type OrgPerson,
  type PeopleFilter,
} from "./people.ts";
import { useHere } from "./use-here";
import { usePaged } from "./use-paged";

/** 交给接口的几件事。没成功时返回原因 */
export type PeopleRequests = {
  invite: Request<[invite: Invite]>;
  /** 重新发送邀请 */
  resend: Request<[ids: readonly string[]]>;
  save: Request<[person: OrgPerson]>;
  setState: Request<[ids: readonly string[], state: "启用" | "停用"]>;
  /** 移除成员、撤回邀请 */
  remove: Request<[ids: readonly string[]]>;
  /** 发一封重置密码的邮件 */
  resetPassword: Request<[id: string]>;
};

const NONE: ReadonlySet<string> = new Set();
const STATE_TONES = { 启用: "success", 停用: "neutral", 待加入: "warning" } as const;

const FIELDS: readonly ExportField[] = [
  { key: "name", label: "姓名" },
  { key: "email", label: "邮箱" },
  { key: "department", label: "部门" },
  { key: "role", label: "角色" },
  { key: "state", label: "状态" },
  { key: "seen", label: "上次登录" },
];

const optionsOf = (names: readonly string[]) => [
  { value: ANY, label: "全部" },
  ...names.map((name) => ({ value: name, label: name })),
];

type Asked = Pick<ConfirmDialogProps, "type" | "title" | "description" | "confirmLabel"> & {
  run: () => Promise<boolean>;
  /** 做完以后打开它的按钮还在，焦点回到按钮上。不传时放到表格上 */
  stays?: boolean;
};

/** 整个组织的成员：全部、待加入、已停用分开看，邀请、改角色、停用都在这里 */
export function OrgMembers({
  people: firstPeople,
  departments,
  roles,
  me,
  now,
  link,
  inviting,
  requests,
  onImport,
  onExport,
}: {
  people: readonly OrgPerson[];
  departments: readonly string[];
  roles: readonly string[];
  /** 登录的人，值是 id。不能停用、移除自己 */
  me: string;
  /** 现在的时间，写成 2026-12-23 14:30 */
  now: string;
  link: InviteLink;
  /** 打开时就弹着“邀请成员”，值是已经填好的邮箱 */
  inviting?: readonly string[];
  requests: PeopleRequests;
  onImport: () => void;
  /** rows 是选的那个范围里的人 */
  onExport: (request: ExportRequest, rows: readonly OrgPerson[]) => Promise<string | undefined>;
}) {
  const [people, setPeople] = useState(firstPeople);
  const [filter, setFilter] = useState(NO_FILTER);
  const [typed, setTyped] = useState("");
  const [selected, setSelected] = useState(NONE);
  const [open, setOpen] = useState<"invite" | "export" | undefined>(inviting && "invite");
  const [editing, setEditing] = useState<OrgPerson>();
  const [asked, setAsked] = useState<Asked>();
  const [asking, setAsking] = useState(false);
  /** 行里的操作正在等接口的几位 */
  const [working, setWorking] = useState(NONE);
  /** 批量栏里点的是哪个按钮 */
  const [bulking, setBulking] = useState<string>();
  /** 正在停用、移除、换角色的几位，接口还没回来。不能再算他们管得了 */
  const leaving = useRef(new Set<string>());
  const here = useHere();

  const table = useRef<HTMLTableElement>(null);
  const body = useRef<HTMLDivElement>(null);
  /** 打开编辑的那个按钮 */
  const from = useRef<Element>(null);
  const keepFocus = useFocusKeep(body, () => table.current);

  const found = people.filter((person) => matchesFilter(person, filter));
  const { shown, page, pageSize, setPage, setPageSize, scrollKey } = usePaged(
    found,
    JSON.stringify(filter),
  );
  // 筛掉的、撤回的不再算勾着，免得动到看不见的人
  const chosen = found.filter(({ id }) => selected.has(id));

  /** 换条件时，勾选都清掉 */
  const refilter = (patch: Partial<PeopleFilter>) => {
    setFilter((before) => ({ ...before, ...patch }));
    setSelected(NONE);
  };
  const clear = (patch: Partial<PeopleFilter> = {}) => {
    setTyped("");
    refilter({ keyword: "", department: ANY, role: ANY, ...patch });
  };
  const update = (targets: readonly OrgPerson[], change: Partial<OrgPerson>) => {
    const ids = new Set(targets.map(({ id }) => id));
    setPeople((before) => before.map((one) => (ids.has(one.id) ? { ...one, ...change } : one)));
  };

  const whoOf = (targets: readonly OrgPerson[]) =>
    targets.length === 1 && targets[0] ? `“${calledOf(targets[0])}”` : ` ${targets.length} 位成员`;
  const idsOf = (targets: readonly OrgPerson[]) => targets.map(({ id }) => id);
  /** 做完的几位不再勾着，别的留着 */
  const unselect = (targets: readonly OrgPerson[]) => {
    const ids = new Set(idsOf(targets));
    setSelected((before) => new Set([...before].filter((id) => !ids.has(id))));
  };
  /** 等接口的时候，这几行的按钮不能再点 */
  const work = async (targets: readonly OrgPerson[], run: () => Promise<string | void>) => {
    const ids = idsOf(targets);
    setWorking((before) => new Set([...before, ...ids]));
    const reason = await attempt(run);
    setWorking((before) => new Set([...before].filter((id) => !ids.includes(id))));
    return reason;
  };

  /** 要停用、移除的几位，行不行。不行就说原因 */
  const refuse = (targets: readonly OrgPerson[], verb: string) => {
    const reason = leavingError(people, targets, { me, verb, leaving: leaving.current });
    if (reason) toast.error(reason);
    return reason !== undefined;
  };
  const leave = async (
    targets: readonly OrgPerson[],
    verb: string,
    run: () => Promise<string | void>,
  ) => {
    // 确认框开着的时候，别处也可能停用了别的管理员，再看一遍
    if (refuse(targets, verb)) return false;
    for (const { id } of targets) leaving.current.add(id);
    const reason = await work(targets, run);
    for (const { id } of targets) leaving.current.delete(id);
    if (reason) toast.error(`没有${verb}：${reason}`);
    return !reason;
  };

  const ask = (next: Asked) => {
    setAsked(next);
    setAsking(true);
  };
  const askStop = (targets: readonly OrgPerson[], many = false) => {
    if (refuse(targets, "停用")) return;
    ask({
      title: targets.length === 1 ? `停用${whoOf(targets)}？` : `停用 ${targets.length} 位成员？`,
      description: "会马上退出登录，不能再进来。创建的内容和记录都保留，以后可以重新启用。",
      confirmLabel: "停用",
      // 单独停用时那一行还在，按钮换成“启用”；批量栏做完会收起
      stays: !many,
      run: async () => {
        const done = await leave(targets, "停用", () => requests.setState(idsOf(targets), "停用"));
        if (done) {
          update(targets, { state: "停用" });
          unselect(targets);
          toast.success(`已停用${whoOf(targets)}`);
        }
        return done;
      },
    });
  };
  const askRemove = (targets: readonly OrgPerson[]) => {
    if (refuse(targets, "移除")) return;
    ask({
      type: "danger",
      title: `移除${whoOf(targets)}？`,
      description: "移除后不能再登录，角色和部门也会清掉。他们创建的内容会留下。",
      confirmLabel: "移除",
      run: async () => {
        const done = await leave(targets, "移除", () => requests.remove(idsOf(targets)));
        if (done) {
          drop(targets);
          toast.success(`已移除${whoOf(targets)}`);
        }
        return done;
      },
    });
  };
  const askWithdraw = (targets: readonly OrgPerson[]) =>
    ask({
      type: "danger",
      title:
        targets.length === 1
          ? `撤回给${whoOf(targets)}的邀请？`
          : `撤回 ${targets.length} 位的邀请？`,
      description: "邮件里的链接会马上失效。以后想让对方加入，要重新邀请。",
      confirmLabel: "撤回邀请",
      run: async () => {
        const reason = await work(targets, () => requests.remove(idsOf(targets)));
        if (reason) toast.error(`没有撤回：${reason}`);
        else {
          drop(targets);
          toast.success(`已撤回给${whoOf(targets)}的邀请`);
        }
        return !reason;
      },
    });
  const drop = (targets: readonly OrgPerson[]) => {
    const ids = new Set(idsOf(targets));
    setPeople((before) => before.filter(({ id }) => !ids.has(id)));
    unselect(targets);
  };

  const start = async (targets: readonly OrgPerson[]) => {
    const reason = await work(targets, () => requests.setState(idsOf(targets), "启用"));
    if (reason) return toast.error(`没有启用：${reason}`);
    update(targets, { state: "启用" });
    unselect(targets);
    toast.success(`已启用${whoOf(targets)}`);
  };
  const resend = async (targets: readonly OrgPerson[]) => {
    const reason = await work(targets, () => requests.resend(idsOf(targets)));
    if (reason) return toast.error(`没有发送：${reason}`);
    update(targets, { invited: now });
    unselect(targets);
    toast.success(`已给${whoOf(targets)}重新发送邀请`);
  };
  const resetPassword = async (person: OrgPerson) => {
    const reason = await work([person], () => requests.resetPassword(person.id));
    if (reason) toast.error(`没有发送：${reason}`);
    else toast.success(`重置密码的邮件已发到 ${person.email}`);
  };
  const save = async (next: OrgPerson) => {
    const before = people.find(({ id }) => id === next.id);
    const demoted = before && before.role !== next.role ? [before] : [];
    // 从管理员换成别的角色，和停用一样要留人
    const refused =
      next.role === ADMIN
        ? undefined
        : leavingError(people, demoted, { me, verb: "修改", leaving: leaving.current });
    if (refused) return refused;
    for (const { id } of demoted) leaving.current.add(id);
    const reason = await attempt(() => requests.save(next));
    for (const { id } of demoted) leaving.current.delete(id);
    if (reason) {
      if (!here.current) toast.error(`“${next.name}”没有保存：${reason}`);
      return reason;
    }
    update([next], { department: next.department, role: next.role });
    toast.success(`已保存“${next.name}”`);
  };
  const invite = async (sent: Invite) => {
    const reason = await attempt(() => requests.invite(sent));
    if (reason) {
      if (!here.current) toast.error(`邀请没有发送：${reason}`);
      return reason;
    }
    const { emails, role, department } = sent;
    setPeople((before) => [
      ...emails.map((email): OrgPerson => ({
        id: email,
        name: "",
        email,
        role,
        department,
        state: "待加入",
        invited: now,
      })),
      ...before,
    ]);
    // 去掉条件、换到“待加入”，刚邀请的几位就排在最前面
    clear({ show: "pending" });
    // 本来就在“待加入”的后几页时，条件没有变，要自己翻回来
    setPage(1);
    toast.success(`已给 ${emails.length} 位发送邀请`);
  };

  const small = (label: string, person: OrgPerson, run: () => void, loading = false) => (
    <Button
      variant="ghost"
      size="sm"
      flush
      aria-label={`${label}${calledOf(person)}`}
      loading={loading}
      onClick={run}
    >
      {label}
    </Button>
  );
  const columns: readonly TableColumn<OrgPerson>[] = [
    {
      key: "name",
      title: "姓名",
      render: ({ name, email, invited }) => (
        <PersonCell
          name={name || email}
          description={name ? email : invited && `${dayText(invited, now)} 邀请`}
        />
      ),
    },
    { key: "department", title: "部门", width: 120, render: ({ department }) => department },
    {
      key: "role",
      title: "角色",
      width: 120,
      render: ({ role }) => (
        <Tag size="sm" tone={role === ADMIN ? "brand" : "neutral"}>
          {role}
        </Tag>
      ),
    },
    {
      key: "state",
      title: "状态",
      width: 120,
      render: ({ state }) => <StatusDot tone={STATE_TONES[state]}>{state}</StatusDot>,
    },
    {
      key: "seen",
      title: "上次登录",
      width: 168,
      render: ({ seen }) => (seen ? <DateCell>{seen}</DateCell> : null),
    },
    {
      key: "actions",
      title: "操作",
      width: 188,
      render: (person) => {
        const busy = working.has(person.id);
        if (person.state === "待加入")
          return (
            <ActionsCell>
              {small("重新发送", person, () => resend([person]), busy)}
              {small("撤回邀请", person, () => askWithdraw([person]))}
            </ActionsCell>
          );
        return (
          <ActionsCell>
            {small("编辑", person, () => {
              from.current = document.activeElement;
              setEditing(person);
            })}
            {person.state === "启用"
              ? small("停用", person, () => askStop([person]))
              : small("启用", person, () => start([person]), busy)}
            <DropdownMenu
              align="end"
              trigger={<IconButton icon={Ellipsis} size="sm" label={`${person.name}的更多操作`} />}
            >
              <MenuItem disabled={busy} onSelect={() => resetPassword(person)}>
                重置密码
              </MenuItem>
              <MenuDivider />
              <MenuItem danger disabled={busy} onSelect={() => askRemove([person])}>
                移除
              </MenuItem>
            </DropdownMenu>
          </ActionsCell>
        );
      },
    },
  ];

  const countOf = (show: PeopleFilter["show"]) =>
    people.filter((person) => isShown(person, show)).length;
  const inTab = countOf(filter.show);
  const waiting = chosen.some(({ id }) => working.has(id));
  const bulk = (label: string, run: () => unknown, danger = false) => (
    <Button
      variant={danger ? "danger" : "outline"}
      size="sm"
      // 点的那个转圈，不变灰：焦点留在上面，批量栏收起时才能还回去
      loading={waiting && bulking === label}
      disabled={waiting && bulking !== label}
      onClick={async () => {
        setBulking(label);
        await run();
        setBulking(undefined);
      }}
    >
      {label}
    </Button>
  );
  const enabled = chosen.filter(({ state }) => state === "启用");
  return (
    <>
      <PageHeader
        type="list"
        title="成员"
        actions={
          <>
            <Button variant="outline" onClick={onImport}>
              导入
            </Button>
            <Button variant="outline" onClick={() => setOpen("export")}>
              导出
            </Button>
            <Button icon={Plus} onClick={() => setOpen("invite")}>
              邀请成员
            </Button>
          </>
        }
      />
      <Tabs
        band
        label="成员状态"
        items={[
          { value: "all", label: "全部", count: people.length },
          { value: "pending", label: "待加入", count: countOf("pending") },
          { value: "stopped", label: "已停用", count: countOf("stopped") },
        ]}
        value={filter.show}
        onValueChange={(show) => refilter({ show })}
      />
      <TableToolbar>
        <SearchField
          placeholder="搜索姓名或邮箱"
          value={typed}
          onValueChange={setTyped}
          onSearch={(keyword) => refilter({ keyword })}
          className="w-60"
        />
        <SelectField
          prefix="部门"
          options={optionsOf(departments)}
          value={filter.department}
          onValueChange={(department) => refilter({ department })}
          className="w-34"
        />
        <SelectField
          prefix="角色"
          options={optionsOf(roles)}
          value={filter.role}
          onValueChange={(role) => refilter({ role })}
          className="w-34"
        />
      </TableToolbar>
      <div ref={body} {...keepFocus} className="flex min-h-0 flex-1 flex-col">
        <Table
          ref={table}
          label="成员"
          columns={columns}
          rows={shown}
          rowKey={({ id }) => id}
          density="lg"
          selection={{ selected, onChange: setSelected, rowLabel: calledOf }}
          scrollKey={scrollKey}
          empty={
            found.length > 0 ? undefined : inTab > 0 ? (
              <EmptyState
                type="noresult"
                title="没有符合条件的成员"
                description="换个条件，或清空筛选后再看。"
                action={
                  <Button variant="outline" onClick={() => clear()}>
                    清空筛选
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={Users}
                title={filter.show === "pending" ? "没有待加入的成员" : "没有停用的成员"}
                description={
                  filter.show === "pending"
                    ? "发出邀请后，还没加入的会列在这里。"
                    : "停用的成员会列在这里，可以重新启用。"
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
            {filter.show === "pending" ? (
              <>
                {bulk("重新发送", () => resend(chosen))}
                {bulk("撤回邀请", () => askWithdraw(chosen), true)}
              </>
            ) : filter.show === "stopped" ? (
              <>
                {bulk("导出", () => setOpen("export"))}
                {bulk("启用", () => start(chosen))}
              </>
            ) : (
              <>
                {bulk("导出", () => setOpen("export"))}
                {bulk("停用", () =>
                  enabled.length > 0
                    ? askStop(enabled, true)
                    : toast.text("选中的成员都没有在用，不用停用"),
                )}
              </>
            )}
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
      <InviteDialog
        open={open === "invite"}
        onOpenChange={(next) => setOpen(next ? "invite" : undefined)}
        first={inviting}
        people={people}
        roles={roles}
        departments={departments}
        role={roles[1] ?? ""}
        department={departments[0] ?? ""}
        link={link}
        onInvite={invite}
      />
      <ExportDialog
        open={open === "export"}
        onOpenChange={(next) => setOpen(next ? "export" : undefined)}
        selected={chosen.length}
        found={found.length}
        total={people.length}
        shown={FIELDS.map(({ key }) => key)}
        fields={FIELDS}
        onExport={(request) =>
          onExport(request, { selected: chosen, found, all: people }[request.range])
        }
      />
      <EditPersonDialog
        person={editing}
        departments={departments}
        roles={roles}
        self={editing?.id === me}
        onClose={() => setEditing(undefined)}
        onSave={save}
        // 改完可能不在结果里了，那一行的按钮还在才回到它上面
        focusAfterClose={() =>
          from.current?.isConnected && !from.current.closest("[inert]") ? undefined : table.current
        }
      />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        type={asked?.type}
        title={asked?.title ?? ""}
        description={asked?.description}
        confirmLabel={asked?.confirmLabel ?? ""}
        onConfirm={() => asked?.run()}
        focusAfterConfirm={asked?.stays ? undefined : table}
      />
    </>
  );
}
