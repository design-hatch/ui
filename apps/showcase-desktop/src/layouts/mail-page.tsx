import {
  Archive,
  AppWindow,
  CircleCheck,
  Download,
  Ellipsis,
  FileText,
  Forward,
  ListFilter,
  Mail as MailIcon,
  MailOpen,
  Reply,
  SquarePen,
  Trash2,
} from "lucide-react";
import { useMemo, useRef } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Button } from "@ui/desktop/button";
import { ContextMenu } from "@ui/desktop/context-menu";
import { confirm } from "@ui/desktop/dialog";
import { Divider } from "@ui/desktop/divider";
import { DropdownMenu, MenuChoices, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { EmptyState } from "@ui/desktop/empty-state";
import { tabStopIn } from "@ui/desktop/focus-return";
import { IconButton } from "@ui/desktop/icon-button";
import { List, ListItem } from "@ui/desktop/list-item";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { toast } from "@ui/desktop/toast";
import { useCommands, usePaletteEntries } from "./commands";
import { ContentColumn } from "./content-column";
import { fileSize } from "./file-size";
import { DetailToolbar, ListAndDetail, useOneAtATime } from "./list-and-detail";
import type { Mail, MailFile, MailFilter } from "./mails";
import { NoResult } from "./no-result";
import type { Store } from "./store";
import { useHere } from "./use-here";
import { type MailRequests, useMails } from "./use-mails";
import { fullText, whenText } from "./when-text";

const FILTERS: readonly { value: MailFilter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "unread", label: "未读" },
  { value: "files", label: "有附件" },
];

export type MailPageProps = MailRequests & {
  store: Store<readonly Mail[]>;
  /** 打开时看哪一封，写它的 id */
  selected?: string;
  /** 窗口的搜索框里写的 */
  query?: string;
  onClearQuery?: () => void;
  now: string;
  onWrite: () => void;
  onReply: (mail: Mail) => void;
  onForward: (mail: Mail) => void;
  onOpenWindow: (mail: Mail) => void;
  onOpenFile: (file: MailFile) => void;
  onSaveFile: (file: MailFile) => void;
};

/** 邮件：左边是列表，右边是选中的那一封。点一下、按方向键，右边立刻换 */
export function MailPage({
  store,
  selected: first,
  query = "",
  onClearQuery,
  now,
  onWrite,
  onReply,
  onForward,
  onOpenWindow,
  onOpenFile,
  onSaveFile,
  ...requests
}: MailPageProps) {
  const one = useOneAtATime();
  const state = useMails({
    store,
    selected: first,
    query,
    visible: one.detailShown,
    ...requests,
  });
  const { mails, shown, mail, filter, setFilter } = state;
  const page = useRef<HTMLDivElement>(null);
  const here = useHere();
  const items = useMemo(
    () => shown.map((mail) => ({ ...mail, key: mail.id, label: mail.subject })),
    [shown],
  );
  const selected = useMemo(() => new Set(state.selected ? [state.selected] : []), [state.selected]);

  const remove = (target: Mail) =>
    void confirm({
      danger: true,
      title: `删除“${target.subject}”？`,
      description: "删除后不能恢复。",
      primary: {
        label: "删除邮件",
        onClick: async () => {
          const reason = await state.remove(target);
          if (reason && !here.current) toast.error(`没有删除“${target.subject}”：${reason}`);
          return reason;
        },
      },
      focusAfterClose: () => tabStopIn(page.current),
    });
  useCommands(mail ? { "open-window": () => onOpenWindow(mail), delete: () => remove(mail) } : {});

  // 归档以后马上换成旁边的一封，按钮还在原处：双击的第二下不能把它也归档了
  const pressed = useRef(0);
  const archive = (target: Mail) => {
    const again = performance.now() - pressed.current < 500;
    pressed.current = performance.now();
    if (!again) void state.archive(target);
  };

  usePaletteEntries([
    {
      key: "write",
      label: "写邮件",
      icon: SquarePen,
      keywords: "xieyoujian xyj",
      onSelect: onWrite,
    },
    ...(mail
      ? [
          {
            key: "reply",
            label: "回复",
            icon: Reply,
            keywords: "huifu hf",
            onSelect: () => onReply(mail),
          },
          {
            key: "forward",
            label: "转发",
            icon: Forward,
            keywords: "zhuanfa zf",
            onSelect: () => onForward(mail),
          },
          {
            key: "archive",
            label: "归档",
            icon: Archive,
            keywords: "guidang gd",
            onSelect: () => archive(mail),
          },
          {
            key: "unread",
            label: mail.unread ? "标为已读" : "标为未读",
            icon: mail.unread ? MailOpen : MailIcon,
            keywords: mail.unread ? "biaoweiyidu bwyd" : "biaoweiweidu bwwd",
            onSelect: () => void state.setUnread(mail, !mail.unread),
          },
        ]
      : []),
  ]);

  /** 工具栏的“更多”和右键菜单里都有的 */
  const more = (target: Mail) => (
    <>
      <MenuItem icon={Forward} onSelect={() => onForward(target)}>
        转发
      </MenuItem>
      <MenuItem
        icon={target.unread ? MailOpen : MailIcon}
        onSelect={() => void state.setUnread(target, !target.unread)}
      >
        {target.unread ? "标为已读" : "标为未读"}
      </MenuItem>
      <MenuItem icon={AppWindow} shortcut="mod+alt+o" onSelect={() => onOpenWindow(target)}>
        在新窗口打开
      </MenuItem>
    </>
  );

  const list = (
    <ContextMenu
      menu={() =>
        mail && (
          <>
            <MenuItem icon={Reply} onSelect={() => onReply(mail)}>
              回复
            </MenuItem>
            {more(mail)}
            <MenuDivider />
            <MenuItem icon={Archive} onSelect={() => archive(mail)}>
              归档
            </MenuItem>
            <MenuItem
              icon={Trash2}
              shortcut={{ mac: "mod+backspace", windows: "delete" }}
              danger
              onSelect={() => remove(mail)}
            >
              删除
            </MenuItem>
          </>
        )
      }
    >
      <div
        className="flex min-h-0 flex-1 flex-col"
        onClick={({ target }) => {
          const id = (target as Element).closest("[data-key]")?.getAttribute("data-key");
          if (!id) return;
          state.read(id);
          one.showDetail();
        }}
      >
        <List
          label="邮件"
          items={items}
          lines={2}
          inset
          keepSelected
          multiple={false}
          plainNames
          selected={selected}
          onSelectedChange={([id]) => id && state.select(id)}
          onOpen={one.narrow ? one.showDetail : () => mail && onOpenWindow(mail)}
          onDelete={() => mail && remove(mail)}
          hidden={(key) => mails.some(({ id }) => id === key)}
          empty={
            query.trim() || filter !== "all" ? (
              <NoResult
                small
                query={query.trim()}
                filtering={filter !== "all"}
                onClearFilter={() => setFilter("all")}
                onClearQuery={onClearQuery}
              />
            ) : (
              <EmptyState
                icon={CircleCheck}
                title="全部处理完了"
                size="sm"
                message="新来的邮件会显示在这里。"
              />
            )
          }
          className="min-h-0 flex-1"
        >
          {({ who, src, subject, preview, at, unread }) => (
            <ListItem
              avatar={{ name: who, src }}
              title={subject}
              description={preview}
              trailing={whenText(at, now)}
              unread={unread}
            />
          )}
        </List>
      </div>
    </ContextMenu>
  );

  return (
    <div ref={page} className="contents">
      <ListAndDetail
        name="mail-list"
        title="邮件"
        one={one}
        tools={
          <>
            <DropdownMenu
              width="sm"
              trigger={
                <IconButton
                  icon={ListFilter}
                  label="筛选"
                  selected={filter !== "all" || undefined}
                />
              }
            >
              <MenuChoices options={FILTERS} value={filter} onValueChange={setFilter} />
            </DropdownMenu>
            <IconButton icon={SquarePen} label="写邮件" onClick={onWrite} />
          </>
        }
        list={list}
        detail={
          <ContentColumn
            toolbar={
              <DetailToolbar
                onBack={one.onBack}
                title={mail?.subject ?? "没有选中邮件"}
                tools={
                  mail && [
                    {
                      key: "archive",
                      icon: Archive,
                      label: "归档",
                      onSelect: () => archive(mail),
                    },
                    {
                      key: "delete",
                      icon: Trash2,
                      label: "删除",
                      shortcut: { mac: "mod+backspace", windows: "delete" },
                      onSelect: () => remove(mail),
                    },
                    { key: "more", icon: Ellipsis, label: "更多", menu: more(mail) },
                  ]
                }
                actions={
                  mail && (
                    <Button size="lg" icon={Reply} onClick={() => onReply(mail)}>
                      回复
                    </Button>
                  )
                }
              />
            }
          >
            {mail ? (
              <MailBody
                key={mail.id}
                mail={mail}
                now={now}
                onOpenFile={onOpenFile}
                onSaveFile={onSaveFile}
              />
            ) : (
              <div className="flex flex-1 items-center">
                <EmptyState
                  icon={MailIcon}
                  title="没有选中邮件"
                  message="从左边选一封，内容会显示在这里。"
                />
              </div>
            )}
          </ContentColumn>
        }
      />
    </div>
  );
}

function MailBody({
  mail: { who, src, to, at, body, files = [], subject },
  now,
  onOpenFile,
  onSaveFile,
}: { mail: Mail } & Pick<MailPageProps, "now" | "onOpenFile" | "onSaveFile">) {
  return (
    <ScrollArea label={subject} className="min-h-0 flex-1">
      <article className="flex flex-col gap-5 px-8 py-6">
        <header className="flex items-center gap-3">
          <Avatar name={who} src={src} />
          <div className="flex min-w-0 flex-1 flex-col select-text">
            <span className="text-ui-sm font-ui-medium wrap-anywhere text-ui-text-primary">
              {who}
            </span>
            <span className="text-ui-xs wrap-anywhere text-ui-text-secondary">
              发给 {to.join("、")}
            </span>
          </div>
          <time className="shrink-0 text-ui-xs text-ui-text-tertiary">{fullText(at, now)}</time>
        </header>
        <Divider />
        <div className="flex cursor-auto flex-col gap-5 text-ui-md leading-ui-relaxed wrap-anywhere whitespace-pre-wrap text-ui-text-primary select-text">
          {body.map((text, index) => (
            // 正文不会变
            <p key={index}>{text}</p>
          ))}
        </div>
        {files.length > 0 && (
          <List label="附件" className="w-70 max-w-full">
            {files.map((file, index) => (
              <ListItem
                // 同一封里能有两个同名的
                key={`${index}-${file.name}`}
                icon={FileText}
                title={file.name}
                description={fileSize(file.bytes)}
                onClick={() => onOpenFile(file)}
                actions={
                  <DropdownMenu
                    align="end"
                    width="sm"
                    trigger={<IconButton icon={Ellipsis} label={`${file.name}，更多`} size="sm" />}
                  >
                    <MenuItem icon={FileText} onSelect={() => onOpenFile(file)}>
                      打开
                    </MenuItem>
                    <MenuItem icon={Download} onSelect={() => onSaveFile(file)}>
                      存到本机
                    </MenuItem>
                  </DropdownMenu>
                }
              />
            ))}
          </List>
        )}
      </article>
    </ScrollArea>
  );
}
