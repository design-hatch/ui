import { Ellipsis, House, Inbox, Share2, Star } from "lucide-react";
import { type ReactNode, startTransition, useOptimistic, useRef } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { AvatarGroup } from "@ui/desktop/avatar-group";
import { Badge } from "@ui/desktop/badge";
import { Breadcrumb } from "@ui/desktop/breadcrumb";
import { Button } from "@ui/desktop/button";
import { Card } from "@ui/desktop/card";
import { Checkbox } from "@ui/desktop/checkbox";
import { Divider } from "@ui/desktop/divider";
import { DropdownMenu } from "@ui/desktop/dropdown-menu";
import { PageState } from "@ui/desktop/page-state";
import { cx } from "@ui/desktop/lib";
import { List, ListItem, ListRow, ListTitle } from "@ui/desktop/list-item";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { ControlRow } from "@ui/desktop/control-row";
import { Switch } from "@ui/desktop/switch";
import { Tabs } from "@ui/desktop/tabs";
import { Tag, type TagTone } from "@ui/desktop/tag";
import { toast } from "@ui/desktop/toast";
import { Toolbar } from "@ui/desktop/toolbar";
import { attempt, type Request } from "./attempt";
import { CommandItems, usePaletteEntries } from "./commands";
import { confirmRemove } from "./confirm-remove";
import { ContentColumn } from "./content-column";
import { fileIcon } from "./file-icons";
import { fileSize } from "./file-size";
import { NoResult } from "./no-result";
import { shareEntries, ShareItems } from "./share-items";
import { useHere } from "./use-here";
import { useKept } from "./use-kept";

const STATUSES = [
  { value: "waiting", label: "未开始" },
  { value: "running", label: "进行中" },
  { value: "done", label: "已完成" },
] as const;
type ProjectStatus = (typeof STATUSES)[number]["value"];
const TONES: Record<ProjectStatus, TagTone> = {
  waiting: "neutral",
  running: "info",
  done: "success",
};

export type ProjectFile = {
  id: string;
  name: string;
  /** 字节 */
  size: number;
  src?: string;
  /** 也写在概览的“附件”里 */
  attached?: boolean;
};

export type Project = {
  name: string;
  status: ProjectStatus;
  starred: boolean;
  /** 有新动态时通知我 */
  notify: boolean;
  description: string;
  owner: string;
  facts: readonly { label: string; value: string }[];
  todos: readonly { id: string; text: string; done: boolean }[];
  files: readonly ProjectFile[];
  members: readonly { name: string; role: string }[];
  /** 新的在前 */
  activity: readonly { id: string; who: string; what: string; when: string }[];
};

export type ProjectEdit = Partial<Pick<Project, "status" | "starred" | "notify" | "todos">>;

const TABS = [
  { value: "overview", label: "概览" },
  { value: "files", label: "文件" },
  { value: "members", label: "成员" },
  { value: "activity", label: "动态" },
  { value: "settings", label: "设置" },
] as const;
type ProjectTab = (typeof TABS)[number]["value"];

export type ProjectDetailProps = {
  project: Project;
  /** 在它上面的几级，最前面的带一个房子 */
  parents: readonly { label: string; onSelect: () => void }[];
  /** 改好了再返回，这时 project 里已经是新的。没改成时返回原因 */
  onEdit: Request<[edit: ProjectEdit]>;
  onRemove: Request;
  /** 删掉以后去哪里 */
  onRemoved: () => void;
  onOpenFile: (file: ProjectFile) => void;
  /** 搜索框里写的，在这个项目的文件里找 */
  query?: string;
  onClearQuery?: () => void;
  /** 这里没有找到时，点了到全部内容里去搜 */
  onSearchAll?: () => void;
  /** 还没做的几样：分享、创建副本、在新窗口打开 */
  onMore: () => void;
};

/** 项目详情：左边几个标签页，右边一张信息卡。窗口窄时信息卡收起来，信息写到概览的最上面 */
export function ProjectDetail({
  project: saved,
  parents,
  onEdit,
  onRemove,
  onRemoved,
  onOpenFile,
  query = "",
  onClearQuery,
  onSearchAll,
  onMore,
}: ProjectDetailProps) {
  const [tab, setTab] = useKept<ProjectTab>("project-tab", "overview");
  /** 搜索时停在“文件”上，清空以后回到原来那一页 */
  const page = query ? "files" : tab;
  /** 先改了再说，没改成就退回去 */
  const [project, show] = useOptimistic(saved, (now, edit: ProjectEdit) => ({ ...now, ...edit }));
  const here = useHere();
  const box = useRef<HTMLDivElement>(null);
  const edit = (change: ProjectEdit) =>
    startTransition(async () => {
      show(change);
      const reason = await attempt(() => onEdit(change));
      if (reason) toast.error(`没有改成：${reason}`);
    });
  const star = () => edit({ starred: !project.starred });
  usePaletteEntries([
    {
      key: "star",
      label: project.starred ? "取消收藏" : "收藏",
      icon: Star,
      keywords: project.starred ? "quxiaoshoucang qxsc" : "shoucang sc",
      onSelect: star,
    },
    ...shareEntries(onMore),
  ]);
  const status = STATUSES.find(({ value }) => value === project.status);
  const { members, activity } = project;
  const words = query.toLocaleLowerCase();
  const found = project.files.filter(({ name }) => name.toLocaleLowerCase().includes(words));

  const files = (list: readonly ProjectFile[], label: string) => (
    <List label={label} className="gap-1">
      {list.map((file) => (
        <ListItem
          key={file.id}
          icon={fileIcon(file)}
          title={file.name}
          trailing={fileSize(file.size)}
          onClick={() => onOpenFile(file)}
        />
      ))}
    </List>
  );
  const facts = <Facts owner={project.owner} facts={project.facts} />;

  const pages: Record<ProjectTab, ReactNode> = {
    overview: (
      <div className="flex flex-col gap-5">
        <Section title="信息" className="@min-[45rem]/detail:hidden">
          {facts}
        </Section>
        <p className="text-ui-md leading-6 wrap-anywhere text-ui-text-primary select-text">
          {project.description}
        </p>
        <Section title="待办">
          {project.todos.map(({ id, text, done }) => (
            <div key={id} className="flex min-h-9 items-center">
              <Checkbox
                checked={done}
                onCheckedChange={(checked) =>
                  edit({
                    todos: project.todos.map((todo) =>
                      todo.id === id ? { ...todo, done: checked } : todo,
                    ),
                  })
                }
              >
                {text}
              </Checkbox>
            </div>
          ))}
        </Section>
        <Section title="附件">
          {files(
            project.files.filter(({ attached }) => attached),
            "附件",
          )}
        </Section>
      </div>
    ),
    files: found.length ? (
      files(found, "文件")
    ) : query ? (
      <NoResult query={query} onClearQuery={onClearQuery} onSearchAll={onSearchAll} />
    ) : (
      <PageState icon={Inbox} title="还没有文件" message="项目里的文件会列在这里" />
    ),
    members: (
      <List label="成员">
        {members.map(({ name, role }) => (
          <ListRow
            key={name}
            leading={<Avatar name={name} size="sm" />}
            trailing={role}
            onClick={onMore}
          >
            <ListTitle>{name}</ListTitle>
          </ListRow>
        ))}
      </List>
    ),
    activity: <Activity items={activity} />,
    settings: (
      <div className="-mx-4 flex flex-col">
        <ControlRow title="进度" description="写在名称旁边，大家都看得到">
          <SegmentedControl
            label="进度"
            options={STATUSES}
            value={project.status}
            onValueChange={(next) => edit({ status: next })}
          />
        </ControlRow>
        <ControlRow title="有新动态时通知我">
          {(names) => (
            <Switch
              {...names}
              checked={project.notify}
              onCheckedChange={(notify) => edit({ notify })}
            />
          )}
        </ControlRow>
      </div>
    ),
  };

  return (
    <ContentColumn
      plain
      toolbar={
        <Toolbar
          title={
            <Breadcrumb
              items={[
                ...parents.map((parent, index) => ({ ...parent, icon: index ? undefined : House })),
                { label: project.name },
              ]}
            />
          }
          tools={[
            {
              key: "star",
              icon: Star,
              label: "收藏",
              selected: project.starred,
              onSelect: star,
            },
            {
              key: "more",
              icon: Ellipsis,
              label: "更多操作",
              menu: (
                <CommandItems
                  icons
                  groups={[["open-window", "duplicate"], ["delete"]]}
                  actions={{
                    "open-window": onMore,
                    duplicate: onMore,
                    delete: () =>
                      void confirmRemove({
                        names: [project.name],
                        unit: "个项目",
                        run: async () => {
                          const reason = await attempt(onRemove);
                          if (!reason && here.current) onRemoved();
                          return reason;
                        },
                        here,
                        box,
                      }),
                  }}
                />
              ),
            },
          ]}
          actions={
            <DropdownMenu
              align="end"
              trigger={
                <Button size="lg" icon={Share2}>
                  分享
                </Button>
              }
            >
              <ShareItems onShare={onMore} />
            </DropdownMenu>
          }
        />
      }
    >
      <div ref={box} className="@container/detail flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 gap-3">
          <Card
            as="section"
            aria-label={project.name}
            className="flex-1 overflow-clip"
            classNames={{ content: "gap-0 p-0" }}
          >
            <div className="flex items-center gap-3 px-6 pt-6 pb-3">
              <h1 className="min-w-0 truncate text-ui-3xl leading-7.25 font-ui-bold text-ui-text-primary select-text">
                {project.name}
              </h1>
              <Tag tone={TONES[project.status]}>{status?.label}</Tag>
              <AvatarGroup className="ml-auto">
                {members.map(({ name }) => (
                  <Avatar key={name} name={name} />
                ))}
              </AvatarGroup>
            </div>
            <Tabs
              label={project.name}
              className="flex-1"
              classNames={{ list: "mx-6" }}
              items={TABS.map((item) =>
                item.value === "members"
                  ? {
                      ...item,
                      badge: <Badge tone="neutral" count={members.length} max={Infinity} />,
                    }
                  : item,
              )}
              value={page}
              onValueChange={(next) => {
                if (query) onClearQuery?.();
                setTab(next);
              }}
            >
              {/* 换一页从头看，不留着上一页滚到的地方 */}
              <ScrollArea key={page} className="min-h-0 flex-1">
                <div className="px-6 py-5">{pages[page]}</div>
              </ScrollArea>
            </Tabs>
          </Card>
          <Card
            as="aside"
            aria-label="信息"
            className="hidden w-64 shrink-0 overflow-clip @min-[45rem]/detail:flex"
            classNames={{ content: "gap-0 p-0" }}
          >
            <ScrollArea className="min-h-0 flex-1">
              <div className="p-4">
                <Section title="信息">{facts}</Section>
                <Divider className="my-4" />
                <Section title="最近动态">
                  <Activity items={activity.slice(0, 3)} />
                </Section>
              </div>
            </ScrollArea>
          </Card>
        </div>
      </div>
    </ContentColumn>
  );
}

const Section = ({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) => (
  <section className={cx("flex flex-col gap-1", className)}>
    <h2 className="text-ui-md font-ui-semibold text-ui-text-primary">{title}</h2>
    {children}
  </section>
);

const Facts = ({ owner, facts }: Pick<Project, "owner" | "facts">) => (
  <dl className="grid gap-x-6 gap-y-1 @max-[45rem]/detail:grid-cols-2">
    {[{ label: "负责人", value: owner }, ...facts].map(({ label, value }, index) => (
      <div key={label} className="flex min-h-8 items-center gap-3">
        <dt className="w-16 shrink-0 text-ui-xs text-ui-text-secondary">{label}</dt>
        <dd className="flex min-w-0 items-center gap-2 text-ui-sm wrap-anywhere text-ui-text-primary select-text">
          {index === 0 && <Avatar name={value} size="sm" />}
          {value}
        </dd>
      </div>
    ))}
  </dl>
);

const Activity = ({ items }: { items: Project["activity"] }) => (
  <ul className="flex flex-col gap-1">
    {items.map(({ id, who, what, when }) => (
      <li key={id} className="flex gap-2 py-1 text-ui-xs select-text">
        <Avatar name={who} size="sm" />
        <div className="min-w-0">
          <p className="wrap-anywhere text-ui-text-primary">
            {who} {what}
          </p>
          <p className="text-ui-text-tertiary">{when}</p>
        </div>
      </li>
    ))}
  </ul>
);
