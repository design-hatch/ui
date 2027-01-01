import {
  ClipboardPaste,
  Copy,
  Ellipsis,
  Eye,
  FileText,
  FileX,
  Folder,
  FolderOpen,
  FolderPlus,
  ImageOff,
  Inbox,
  Pencil,
  Scissors,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { ContextMenu } from "@ui/desktop/context-menu";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { EmptyState } from "@ui/desktop/empty-state";
import { IconButton } from "@ui/desktop/icon-button";
import { ImageFill } from "@ui/desktop/image-fill";
import {
  List,
  ListDescription,
  ListItem,
  type ListItemProps,
  ListRow,
  ListTitle,
} from "@ui/desktop/list-item";
import { usePlatform } from "@ui/desktop/platform";
import { Row } from "../../row";

const LIST_CARD = "w-76 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-2 shadow-ui-sm";

const LIST_STATES = [
  { title: "标题文字" },
  { title: "选中", selected: true },
  { title: "不能用", disabled: true },
];

/** 前面放什么，单行、双行各一种大小 */
const LIST_LEADINGS: [string, (tall: boolean) => ReactNode][] = [
  ["头像", (tall) => <Avatar name="李四" size={tall ? "md" : "sm"} />],
  [
    "图片",
    (tall) => (
      <ImageFill
        src={null}
        icon={ImageOff}
        iconSize={16}
        className={tall ? "size-10 rounded-ui-sm" : "size-6 rounded-ui-sm"}
      />
    ),
  ],
];

/** 只有图标和文字的用 ListItem */
function ListItemStates({ description, icon }: Pick<ListItemProps, "description" | "icon">) {
  return (
    <div className={LIST_CARD}>
      <List label="几种状态">
        {LIST_STATES.map((state) => (
          <ListItem
            key={state.title}
            {...state}
            icon={icon}
            description={description}
            trailing="昨天"
          />
        ))}
      </List>
    </div>
  );
}

/** 前面放别的用 ListRow，自己拼 */
function ListRowStates({ tall = false, leading }: { tall?: boolean; leading: ReactNode }) {
  return (
    <div className={LIST_CARD}>
      <List label="几种状态">
        {LIST_STATES.map(({ title, ...state }) => (
          <ListRow
            key={title}
            {...state}
            tall={tall}
            leading={state.disabled ? <span className="flex opacity-50">{leading}</span> : leading}
            trailing="昨天"
          >
            <ListTitle>{title}</ListTitle>
            {tall && <ListDescription>补充说明文字</ListDescription>}
          </ListRow>
        ))}
      </List>
    </div>
  );
}

type ListFile = { key: string; label: string; folder?: boolean; detail: string; parent?: string };

const LIST_FILES: readonly ListFile[] = [
  { key: "contracts", label: "合同", folder: true, detail: "3 项" },
  { key: "photos", label: "活动照片", folder: true, detail: "24 项" },
  { key: "archive", label: "归档", folder: true, detail: "12 项" },
  ...[
    "采访提纲.docx",
    "常见问题.md",
    "发布清单.md",
    "费用明细.xlsx",
    "封面图.png",
    "工作周报.docx",
    "会议记录.md",
    "会议议程.docx",
    "活动总结.docx",
    "季度汇报.pptx",
    "旧版说明.pdf",
    "培训课件.pptx",
    "签到表.xlsx",
    "使用说明.pdf",
    "通知草稿.md",
    "物料清单.xlsx",
    "项目计划.docx",
    "新版首页改版方案评审意见和后续安排汇总 终稿.docx",
    "宣传海报.png",
    "预算表.xlsx",
    "值班表.xlsx",
    "Agenda.docx",
    "Budget.xlsx",
    "Release notes 2.0.md",
    "Report.pdf",
    "Roadmap.pptx",
    "第 1.5 节的内容",
    "没有后缀的文件",
  ].map((label, index) => ({ key: `file-${index}`, label, detail: `${36 + index * 28} KB` })),
];

/** 能操作的一组：多选、改名、剪切粘贴、拖进文件夹、右键 */
function ListFilesDemo() {
  const [files, setFiles] = useState(LIST_FILES);
  const [inside, setInside] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [cut, setCut] = useState<ReadonlySet<string>>(new Set());
  const [renaming, setRenaming] = useState<string | null>(null);
  const [said, setSaid] = useState("还没有操作");
  const items = useMemo(
    () => files.filter(({ parent }) => (parent ?? null) === inside),
    [files, inside],
  );
  const nameOf = (key: string) => files.find((file) => file.key === key)?.label ?? key;
  const tell = (action: string, keys: readonly string[]) =>
    setSaid(
      keys.length === 1 ? `${action}“${nameOf(keys[0] ?? "")}”` : `${action} ${keys.length} 项`,
    );

  const moveTo = (keys: readonly string[], folder: string | null) =>
    setFiles((all) =>
      all.map((file) =>
        keys.includes(file.key) ? { ...file, parent: folder ?? undefined } : file,
      ),
    );
  const open = (key: string) => {
    tell("打开", [key]);
    if (files.find((file) => file.key === key)?.folder) setInside(key);
  };
  const remove = (keys: readonly string[]) => {
    setFiles((all) => all.filter(({ key }) => !keys.includes(key)));
    tell("删除", keys);
  };
  const create = () => {
    const key = `new-${files.length}`;
    setFiles((all) => [
      { key, label: "新建文件夹", folder: true, detail: "0 项", parent: inside ?? undefined },
      ...all,
    ]);
    setSelected(new Set([key]));
    setRenaming(key);
  };
  const paste = () => {
    moveTo([...cut], inside);
    setCut(new Set());
    setSaid(`粘贴 ${cut.size} 项`);
  };
  const operations = (keys: readonly string[]): ReactNode => (
    <>
      <MenuItem
        icon={FolderOpen}
        shortcut="mod+o"
        disabled={keys.length > 1}
        onSelect={() => open(keys[0] ?? "")}
      >
        打开
      </MenuItem>
      <MenuItem
        icon={Pencil}
        shortcut={{ mac: "enter", windows: "f2" }}
        disabled={keys.length > 1}
        onSelect={() => setRenaming(keys[0] ?? null)}
      >
        重命名
      </MenuItem>
      <MenuDivider />
      <MenuItem icon={Scissors} shortcut="mod+x" onSelect={() => setCut(new Set(keys))}>
        剪切
      </MenuItem>
      <MenuItem icon={Copy} shortcut="mod+c" onSelect={() => tell("复制", keys)}>
        复制
      </MenuItem>
      <MenuDivider />
      <MenuItem
        icon={Trash2}
        danger
        shortcut={{ mac: "mod+backspace", windows: "delete" }}
        onSelect={() => remove(keys)}
      >
        删除
      </MenuItem>
    </>
  );

  return (
    <div className="flex w-76 flex-col gap-2">
      <ContextMenu
        menu={() =>
          selected.size > 0 ? (
            operations([...selected])
          ) : (
            <>
              <MenuItem icon={FolderPlus} shortcut="mod+shift+n" onSelect={create}>
                新建文件夹
              </MenuItem>
              <MenuItem
                icon={ClipboardPaste}
                shortcut="mod+v"
                disabled={cut.size === 0}
                onSelect={paste}
              >
                粘贴
              </MenuItem>
            </>
          )
        }
      >
        <List
          label="文件"
          items={items}
          padded
          className="h-100 rounded-ui-xl bg-ui-bg-surface ground-ui-surface pt-2 shadow-ui-sm"
          selected={selected}
          onSelectedChange={setSelected}
          onOpen={open}
          onPreview={(key) => tell("预览", [key])}
          onDelete={remove}
          cut={cut}
          onCut={(keys) => setCut(new Set(keys))}
          onCopy={(keys) => tell("复制", keys)}
          onPaste={paste}
          renaming={renaming}
          onRenamingChange={setRenaming}
          onRename={(key, name) => {
            if (items.some((file) => file.label === name && file.key !== key))
              return "已经有同名的文件";
            setFiles((all) =>
              all.map((file) => (file.key === key ? { ...file, label: name } : file)),
            );
          }}
          onMove={(keys, folder, copy) => {
            if (!copy) moveTo(keys, folder);
            setSaid(`${copy ? "复制" : "移动"} ${keys.length} 项到“${nameOf(folder)}”`);
          }}
          onDropFiles={(dropped, folder) =>
            setSaid(`拖进来 ${dropped.length} 个文件，放进“${nameOf(folder)}”`)
          }
          empty={
            <EmptyState
              icon={Inbox}
              size="sm"
              title="这个文件夹是空的"
              message="在空白处点右键可以新建"
            />
          }
        >
          {({ key, label, folder, detail }) => (
            <ListItem
              title={label}
              icon={folder ? Folder : FileText}
              trailing={detail}
              actions={
                <DropdownMenu
                  align="end"
                  trigger={<IconButton size="sm" icon={Ellipsis} label="更多" tooltip={false} />}
                >
                  {operations([key])}
                </DropdownMenu>
              }
            />
          )}
        </List>
      </ContextMenu>
      <span className="flex items-center gap-2 text-ui-xs text-ui-text-secondary">
        <span data-said className="min-w-0 flex-1 truncate">
          {said}
        </span>
        {inside !== null && (
          <button type="button" onClick={() => setInside(null)} className="text-ui-brand-text">
            回到上一层
          </button>
        )}
      </span>
    </div>
  );
}

const LIST_CHATS = [
  ["李四", "新的文档已经发给你了", "10:24"],
  ["王五", "周五之前给我就行", "09:40"],
  ["赵六", "好的，收到", "昨天"],
  ["孙七", "会议室换到三楼了", "昨天"],
  ["周八", "[图片]", "周一"],
  ["吴九", "下周的安排我再确认一下", "周一"],
  ["郑十", "谢谢", "12-18"],
].map(([label = "", last, time]) => ({ key: label, label, last, time }));

/** 选了谁，右边就显示谁：点空白处、按 Esc 都不取消 */
function ListChatsDemo() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["李四"]));
  return (
    <div className="flex h-80 w-140 gap-3">
      <List
        label="会话"
        items={LIST_CHATS}
        lines={2}
        padded
        multiple={false}
        keepSelected
        selected={selected}
        onSelectedChange={setSelected}
        className="w-76 rounded-ui-xl bg-ui-bg-surface ground-ui-surface pt-2 shadow-ui-sm"
      >
        {({ label, last, time }) => (
          <ListRow
            leading={<Avatar name={label} />}
            trailing={time}
            actions={<IconButton size="sm" icon={Ellipsis} label="更多" tooltip={false} />}
          >
            <ListTitle>{label}</ListTitle>
            <ListDescription>{last}</ListDescription>
          </ListRow>
        )}
      </List>
      <div className="flex min-w-0 flex-1 items-center justify-center rounded-ui-xl bg-ui-bg-surface ground-ui-surface text-ui-sm text-ui-text-secondary shadow-ui-sm">
        {`和${[...selected].join()}的会话`}
      </div>
    </div>
  );
}

const LIST_LONG = Array.from({ length: 5000 }, (_, index) => ({
  key: `${index}`,
  label: `第 ${index + 1} 份记录.md`,
}));

function ListLongDemo() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  return (
    <div className="flex w-76 flex-col gap-2">
      <List
        label="很长的列表"
        items={LIST_LONG}
        padded
        selected={selected}
        onSelectedChange={setSelected}
        className="h-80 rounded-ui-xl bg-ui-bg-surface ground-ui-surface pt-2 shadow-ui-sm"
      >
        {({ key, label }) => (
          <ListItem title={label} icon={FileText} trailing={`${Number(key) + 1}`} />
        )}
      </List>
      <span className="text-ui-xs text-ui-text-secondary">
        {selected.size > 0 ? `已选 ${selected.size} 项` : "一共 5000 项"}
      </span>
    </div>
  );
}

export function ListItemDemo() {
  const mac = usePlatform() === "mac";
  return (
    <>
      <Row label="没有前置">
        <ListItemStates />
        <ListItemStates description="补充说明文字" />
      </Row>
      <Row label="图标">
        <ListItemStates icon={FileText} />
        <ListItemStates icon={FileText} description="补充说明文字" />
      </Row>
      {LIST_LEADINGS.map(([label, leading]) => (
        <Row key={label} label={label}>
          <ListRowStates leading={leading(false)} />
          <ListRowStates leading={leading(true)} tall />
        </Row>
      ))}
      <Row label="特殊情况">
        <div className={LIST_CARD}>
          <List label="特殊情况">
            <ListItem
              title="新版首页改版方案评审意见和后续安排汇总 终稿.docx"
              icon={FileText}
              trailing="昨天"
            />
            <ListItem
              title="旧版说明.pdf"
              description="文件已经移走或删除"
              icon={FileX}
              tone="muted"
            />
            <ListRow
              tall
              leading={<Avatar name="王五" />}
              trailing="09:40"
              actions={<IconButton size="sm" icon={Ellipsis} label="更多" />}
              badge={<Badge type="dot" />}
            >
              <ListTitle>王五提到了你</ListTitle>
              <span className="sr-only">没看过</span>
              <ListDescription>在“项目计划”里</ListDescription>
            </ListRow>
          </List>
        </div>
      </Row>
      <Row label="点了就去某处">
        <div className={LIST_CARD}>
          <List label="更多设置">
            <ListItem title="通用" icon={Settings} href="#general" selected />
            <ListItem
              title="成员"
              icon={Users}
              href="#members"
              trailing="12 人"
              actions={<IconButton size="sm" icon={Ellipsis} label="成员的更多操作" />}
            />
            <ListItem title="隐私" icon={ShieldCheck} href="#privacy" />
            <ListItem title="预览" icon={Eye} onClick={() => {}} />
            <ListItem title="还不能用的" icon={Settings} href="#later" disabled />
          </List>
        </div>
      </Row>
      <Row label="能操作的">
        <ListFilesDemo />
        <p className="w-60 text-ui-xs leading-5 text-ui-text-secondary">
          点一下选中，{mac ? "⌘" : "Ctrl"} 加选，Shift 连着选；方向键、Home、End
          移动，直接打字跳转，中文按拼音首字母。
          {mac ? "回车或 F2" : "F2"} 改名，已经选中的再点一次名称也行。能拖进文件夹，右键有菜单。
        </p>
      </Row>
      <Row label="选了就显示">
        <ListChatsDemo />
      </Row>
      <Row label="5000 项">
        <ListLongDemo />
      </Row>
    </>
  );
}
