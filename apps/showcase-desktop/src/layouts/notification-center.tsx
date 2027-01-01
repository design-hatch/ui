import { CircleCheck, Ellipsis, MailCheck, MailOpen, Settings, Trash2 } from "lucide-react";
import { type ReactElement, type RefObject, useRef, useState } from "react";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { Button } from "@ui/desktop/button";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { PageState } from "@ui/desktop/page-state";
import { IconButton } from "@ui/desktop/icon-button";
import { List, ListDescription, ListRow, ListTitle } from "@ui/desktop/list-item";
import { Popover, PopoverTitle } from "@ui/desktop/popover";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { type Notice, type NoticeRow, noticeSections } from "./notices";
import { whenText } from "./when-text";

export type NotificationCenterProps = {
  notices: readonly Notice[];
  now: string;
  /** 点一条：去它说的那个地方。合在一起的给最新的那条，已读由这里标 */
  onOpen: (notice: Notice) => void;
  onUnreadChange: (notices: readonly Notice[], unread: boolean) => void;
  onRemove: (notices: readonly Notice[]) => void;
  /** 通知设置 */
  onSettings: () => void;
};

/**
 * 通知中心：点铃铛从旁边弹出，点外面或按 Esc 收起。点一条就去那里，并且标为已读。
 * 铃铛在侧边栏底部时往上弹，在标题栏里放不下，自己换到下面
 */
export function NotificationCenter({
  trigger,
  defaultOpen = false,
  ...panel
}: NotificationCenterProps & {
  /** 铃铛 */
  trigger: ReactElement;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const list = useRef<HTMLDivElement>(null);
  return (
    <Popover
      aria-label="通知"
      classNames={{ panel: "w-auto rounded-ui-xl", content: "gap-0 overflow-hidden p-0" }}
      side="top"
      sideOffset={8}
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
      // 停在第一条上，不停在“全部标为已读”上
      initialFocus={() => firstRow(list.current) ?? true}
    >
      <Panel {...panel} list={list} onClose={() => setOpen(false)} />
    </Popover>
  );
}

const firstRow = (list: HTMLElement | null) =>
  list?.querySelector<HTMLElement>("[role=listitem] button");

type Filter = "all" | "unread";

function Panel({
  notices,
  now,
  onOpen,
  onUnreadChange,
  onRemove,
  onSettings,
  list,
  onClose,
}: NotificationCenterProps & { list: RefObject<HTMLDivElement | null>; onClose: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  /** 只看未读时刚标为已读的：还留在原处，换一次才收走，不然点一下就跳走一行 */
  const [handled, setHandled] = useState<ReadonlySet<string>>(new Set());
  const box = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  // 删掉一条、全部处理完以后，焦点留在面板里
  const keep = useFocusKeep(
    box,
    () => firstRow(list.current) ?? tabs.current?.querySelector<HTMLElement>("[tabindex='0']"),
  );

  const all = noticeSections(notices, now);
  const count = all.flatMap(({ rows }) => rows).filter(({ unread }) => unread).length;
  const sections =
    filter === "all"
      ? all
      : all
          .map((section) => ({
            ...section,
            rows: section.rows.filter(({ unread, key }) => unread || handled.has(key)),
          }))
          .filter(({ rows }) => rows.length > 0);

  const setUnread = ({ key, notices: same }: NoticeRow, unread: boolean) => {
    setHandled(new Set([...handled, key]));
    onUnreadChange(same, unread);
  };

  return (
    <div ref={box} {...keep} className="flex h-130 min-h-0 w-94 max-w-full flex-col">
      <div className="flex h-12 shrink-0 items-center gap-1 pr-3 pl-4">
        <PopoverTitle className="min-w-0 flex-1 truncate text-ui-lg font-ui-semibold text-ui-text-primary">
          通知
        </PopoverTitle>
        <Button
          variant="ghost"
          size="sm"
          disabled={!count}
          onClick={() => {
            // 点完它就变灰了，先把焦点挪到列表上
            firstRow(list.current)?.focus();
            setHandled(new Set());
            onUnreadChange(notices, false);
          }}
        >
          全部标为已读
        </Button>
        <IconButton
          icon={Settings}
          label="通知设置"
          size="sm"
          onClick={() => {
            onClose();
            onSettings();
          }}
        />
      </div>
      <div className="flex shrink-0 border-b border-ui-border-default px-4 pb-3">
        <SegmentedControl
          ref={tabs}
          label="看哪些通知"
          options={[
            { value: "all", label: "全部" },
            { value: "unread", label: count ? `未读 ${count}` : "未读" },
          ]}
          value={filter}
          onValueChange={(next) => {
            setFilter(next);
            setHandled(new Set());
          }}
          className="w-40"
        />
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div ref={list} className="flex flex-col gap-0.5 p-2">
          {sections.map(({ key, label, rows }) => (
            <section key={key} className="flex flex-col gap-0.5">
              <h3 className="flex h-7 shrink-0 items-center px-3 text-ui-xs text-ui-text-secondary">
                {label}
              </h3>
              <List label={label}>
                {rows.map((row) => (
                  <ListRow
                    key={row.key}
                    tall
                    leading={<Avatar name={row.notices[0].who} image={row.notices[0].src} />}
                    trailing={whenText(row.notices[0].at, now)}
                    badge={row.unread && <Badge />}
                    onClick={() => {
                      onClose();
                      onUnreadChange(row.notices, false);
                      onOpen(row.notices[0]);
                    }}
                    actions={
                      <DropdownMenu
                        align="end"
                        width="sm"
                        trigger={
                          <IconButton icon={Ellipsis} label={`${row.title}，更多`} size="sm" />
                        }
                      >
                        <MenuItem
                          icon={row.unread ? MailOpen : MailCheck}
                          onSelect={() => setUnread(row, !row.unread)}
                        >
                          {row.unread ? "标为已读" : "标为未读"}
                        </MenuItem>
                        <MenuDivider />
                        <MenuItem icon={Trash2} danger onSelect={() => onRemove(row.notices)}>
                          删除这条通知
                        </MenuItem>
                      </DropdownMenu>
                    }
                  >
                    <ListTitle>{row.title}</ListTitle>
                    {row.unread && <span className="sr-only">没看过</span>}
                    <ListDescription>{row.detail}</ListDescription>
                  </ListRow>
                ))}
              </List>
            </section>
          ))}
          {sections.length === 0 && (
            <PageState
              icon={CircleCheck}
              size="sm"
              announce
              title={filter === "unread" ? "没有未读的通知" : "还没有通知"}
              message="有新的会显示在这里。"
              className="h-80"
            />
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
