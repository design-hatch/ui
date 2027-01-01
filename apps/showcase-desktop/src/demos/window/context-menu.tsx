import {
  AppWindow,
  ClipboardPaste,
  Copy,
  FolderOpen,
  Info,
  Link,
  Mail,
  Pencil,
  Redo2,
  Scissors,
  Share2,
  Trash2,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { ContextMenu } from "@ui/desktop/context-menu";
import { MenuDivider, MenuItem, MenuSub } from "@ui/desktop/dropdown-menu";
import { Row } from "../../row";

const contextMenuArea =
  "flex h-28 w-72 items-center justify-center rounded-ui-lg bg-ui-bg-surface ground-ui-surface text-ui-sm text-ui-text-secondary shadow-ui-sm outline-none focus-visible:outline-2 focus-visible:outline-ui-border-focus";

export function ContextMenuDemo() {
  const [last, setLast] = useState("");
  return (
    <>
      <Row label="文件">
        <ContextMenu
          menu={
            <>
              <MenuItem icon={FolderOpen} shortcut="mod+o" onSelect={() => setLast("打开")}>
                打开
              </MenuItem>
              <MenuItem icon={AppWindow} shortcut="mod+alt+o">
                在新窗口打开
              </MenuItem>
              <MenuDivider />
              <MenuItem
                icon={Pencil}
                shortcut={{ mac: "enter", windows: "f2" }}
                onSelect={() => setLast("重命名")}
              >
                重命名
              </MenuItem>
              <MenuItem icon={Copy} shortcut="mod+d">
                创建副本
              </MenuItem>
              <MenuSub icon={Share2} label="分享到">
                <MenuItem icon={Link}>拷贝链接</MenuItem>
                <MenuItem icon={Mail}>邮件</MenuItem>
              </MenuSub>
              <MenuItem icon={Info} shortcut="mod+i">
                显示简介
              </MenuItem>
              <MenuDivider />
              <MenuItem
                icon={Trash2}
                danger
                shortcut={{ mac: "mod+backspace", windows: "delete" }}
                onSelect={() => setLast("删除")}
              >
                删除
              </MenuItem>
            </>
          }
        >
          <div tabIndex={0} className={contextMenuArea}>
            {last ? `刚才选了：${last}` : "在这里点右键"}
          </div>
        </ContextMenu>
      </Row>
      <Row label="文字">
        <ContextMenu
          width="sm"
          menu={
            <>
              <MenuItem icon={Undo2} shortcut="mod+z">
                撤销
              </MenuItem>
              <MenuItem icon={Redo2} shortcut={{ mac: "mod+shift+z", windows: "mod+y" }} disabled>
                重做
              </MenuItem>
              <MenuDivider />
              <MenuItem icon={Scissors} shortcut="mod+x">
                剪切
              </MenuItem>
              <MenuItem icon={Copy} shortcut="mod+c">
                复制
              </MenuItem>
              <MenuItem icon={ClipboardPaste} shortcut="mod+v">
                粘贴
              </MenuItem>
            </>
          }
        >
          <div tabIndex={0} className={contextMenuArea}>
            文字上的右键菜单
          </div>
        </ContextMenu>
      </Row>
    </>
  );
}
