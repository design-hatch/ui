import {
  Ellipsis,
  FilePlus,
  FolderOpen,
  FolderSearch,
  Inbox,
  LayoutTemplate,
  ListX,
} from "lucide-react";
import { useRef, useState } from "react";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { Button } from "@ui/desktop/button";
import { Checkbox } from "@ui/desktop/checkbox";
import { ContextMenu } from "@ui/desktop/context-menu";
import { DropdownMenu, MenuItem } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import type { IconComponent } from "@ui/desktop/lib";
import { List, ListItem } from "@ui/desktop/list-item";
import { PageState } from "@ui/desktop/page-state";
import { BrandLogo } from "../components/brand-logo";
import { LinkButton } from "./link-button";
import { onlyOnRow } from "./only-on-row";
import { recentTime } from "./recent-time";

export type RecentFile = {
  id: string;
  name: string;
  icon: IconComponent;
  /** 放在哪，例如 文稿 / 工作 */
  place: string;
  /** 上次打开的时间，例如 2026-12-23 14:30 */
  opened: string;
  /** 原来的位置上没有了：移走、改名或者删掉了 */
  missing?: boolean;
};

export type WelcomeProps = {
  /** 应用的名称 */
  name: string;
  version: string;
  recent: readonly RecentFile[];
  now: string;
  onNew: () => void;
  onOpenFile: () => void;
  onTemplate: () => void;
  /** 打开最近的一份 */
  onOpen: (id: string) => void;
  /** 找不到的那一份，重新选位置 */
  onLocate: (id: string) => void;
  /** 只从这里去掉，不删文件 */
  onForget: (ids: readonly string[]) => void;
  /**
   * “启动时显示这个窗口”。打开应用时先照偏好设置里选的做；选的是“恢复上次的窗口”、
   * 又没有能恢复的，勾着就出这一页，没勾就打开收件箱
   */
  showOnStart: boolean;
  onShowOnStartChange: (show: boolean) => void;
};

/** 欢迎页：左边是从哪开始，右边是最近打开的 */
export function Welcome({
  name,
  version,
  recent,
  now,
  onNew,
  onOpenFile,
  onTemplate,
  onOpen,
  onLocate,
  onForget,
  showOnStart,
  onShowOnStartChange,
}: WelcomeProps) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const first = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLElement>(null);
  // 清空以后右边没有能停的了，焦点到“新建文档”
  const keep = useFocusKeep(card, () => first.current);
  const items = recent.map((file) => ({ ...file, key: file.id, label: file.name }));

  const open = ({ id, missing }: RecentFile) => (missing ? onLocate(id) : onOpen(id));
  const menu = (file: RecentFile) => (
    <>
      <MenuItem icon={file.missing ? FolderSearch : FolderOpen} onSelect={() => open(file)}>
        {file.missing ? "重新选位置…" : "打开"}
      </MenuItem>
      <MenuItem icon={ListX} onSelect={() => onForget([file.id])}>
        从列表里去掉
      </MenuItem>
    </>
  );

  return (
    <main className="flex min-w-0 flex-1 gap-3">
      <div className="flex w-68 shrink-0 flex-col gap-6 pt-5 pr-3 pb-2 pl-2">
        <div className="flex flex-col items-start gap-3">
          <BrandLogo size={48} />
          <div className="flex max-w-full flex-col gap-1">
            <h1 className="text-ui-2xl leading-ui-tight font-ui-bold wrap-anywhere">{name}</h1>
            <p className="text-ui-xs text-ui-text-secondary">版本 {version}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Button ref={first} variant="secondary" size="lg" icon={FilePlus} onClick={onNew}>
            新建文档
          </Button>
          <Button variant="secondary" size="lg" icon={FolderOpen} onClick={onOpenFile}>
            打开文件…
          </Button>
          <Button variant="secondary" size="lg" icon={LayoutTemplate} onClick={onTemplate}>
            从模板创建
          </Button>
        </div>
        <div className="mt-auto">
          <Checkbox checked={showOnStart} onCheckedChange={onShowOnStartChange}>
            启动时显示这个窗口
          </Checkbox>
        </div>
      </div>
      <section
        ref={card}
        {...keep}
        className="flex min-w-0 flex-1 flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm forced-colors:outline"
      >
        <div className="flex h-11 shrink-0 items-center gap-3 px-5 pt-1">
          <h2 className="min-w-0 flex-1 text-ui-sm font-ui-semibold">最近打开</h2>
          {recent.length > 0 && (
            <LinkButton onClick={() => onForget(recent.map(({ id }) => id))}>清空</LinkButton>
          )}
        </div>
        <div
          onContextMenuCapture={onlyOnRow("[role=row]")}
          className="flex min-h-0 flex-1 flex-col"
        >
          <ContextMenu
            menu={() => {
              const file = recent.find(({ id }) => selected.has(id));
              return file && menu(file);
            }}
          >
            <List
              label="最近打开"
              className="min-h-0 flex-1"
              padded
              plainNames
              lines={2}
              multiple={false}
              items={items}
              selected={selected}
              onSelectedChange={setSelected}
              onOpen={(id) => {
                const file = recent.find((one) => one.id === id);
                if (file) open(file);
              }}
              onDelete={onForget}
              empty={
                <PageState
                  icon={Inbox}
                  size="sm"
                  title="还没有打开过文件"
                  message="打开过的会列在这里，方便接着用。"
                />
              }
            >
              {(file) => (
                <ListItem
                  title={file.name}
                  icon={file.icon}
                  description={file.missing ? "找不到了，双击重新选位置" : file.place}
                  tone={file.missing ? "muted" : "default"}
                  trailing={recentTime(file.opened, now)}
                  actions={
                    <DropdownMenu
                      align="end"
                      trigger={
                        <IconButton
                          size="sm"
                          icon={Ellipsis}
                          label={`“${file.name}”的更多操作`}
                          tooltip={false}
                        />
                      }
                    >
                      {menu(file)}
                    </DropdownMenu>
                  }
                />
              )}
            </List>
          </ContextMenu>
        </div>
      </section>
    </main>
  );
}
