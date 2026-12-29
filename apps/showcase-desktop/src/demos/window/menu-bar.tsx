import { useRef, useState } from "react";
import { MenuCheck, MenuDivider, MenuItem, MenuSub } from "@/components/ui/dropdown-menu";
import { MenuBar } from "@/components/ui/menu-bar";
import { usePlatform } from "@/components/ui/platform";
import { TextField } from "@/components/ui/text-field";
import { Row } from "../../row";

const MENU_BAR_RECENT = ["项目计划(1)", "预算表(2)", "会议记录(3)"];

export function MenuBarDemo() {
  const windows = usePlatform() === "windows";
  const [last, setLast] = useState("还没选");
  const [sidebar, setSidebar] = useState(true);
  const [inspector, setInspector] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  return (
    <>
      <Row label="Windows">
        {!windows && (
          <span className="pt-1.5 text-ui-sm text-ui-text-secondary">
            macOS 的菜单栏由系统画，这里不显示。把上面的平台换成 Windows 再看
          </span>
        )}
        <MenuBar
          className="w-full bg-ui-bg-page"
          menus={[
            {
              label: "文件(F)",
              width: "lg",
              content: (
                <>
                  <MenuItem shortcut="mod+alt+n" onSelect={() => setLast("新建窗口")}>
                    新建窗口(W)
                  </MenuItem>
                  <MenuItem shortcut="mod+n" onSelect={() => setLast("新建文档")}>
                    新建文档(N)
                  </MenuItem>
                  <MenuItem shortcut="mod+o" onSelect={() => setLast("打开")}>
                    打开(O)…
                  </MenuItem>
                  <MenuSub label="打开最近(R)">
                    {MENU_BAR_RECENT.map((name) => (
                      <MenuItem key={name} onSelect={() => setLast(name)}>
                        {name}
                      </MenuItem>
                    ))}
                  </MenuSub>
                  <MenuDivider />
                  <MenuItem shortcut="mod+s" detail="没有改动" disabled>
                    保存(S)
                  </MenuItem>
                  <MenuItem shortcut="mod+shift+s" onSelect={() => setLast("另存为")}>
                    另存为(A)…
                  </MenuItem>
                  <MenuItem onSelect={() => setLast("导出")}>导出(E)</MenuItem>
                  <MenuDivider />
                  <MenuItem shortcut="mod+," onSelect={() => setLast("偏好设置")}>
                    偏好设置(P)
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem shortcut="mod+w" onSelect={() => setLast("关闭窗口")}>
                    关闭窗口(C)
                  </MenuItem>
                  {/* 不写 Alt+F4：这组键由系统管，关的只是当前窗口 */}
                  <MenuItem onSelect={() => setLast("退出")}>退出(X)</MenuItem>
                </>
              ),
            },
            {
              label: "编辑(E)",
              content: (
                <>
                  <MenuItem shortcut="mod+c" onSelect={() => setLast("复制")}>
                    复制(C)
                  </MenuItem>
                  <MenuItem shortcut="mod+v" onSelect={() => setLast("粘贴")}>
                    粘贴(P)
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem shortcut="mod+f" onSelect={() => search.current?.focus()}>
                    查找(F)
                  </MenuItem>
                </>
              ),
            },
            {
              label: "查看(V)",
              content: (
                <>
                  <MenuCheck checked={sidebar} onCheckedChange={setSidebar} shortcut="mod+b">
                    显示侧边栏(S)
                  </MenuCheck>
                  <MenuCheck
                    checked={inspector}
                    onCheckedChange={setInspector}
                    shortcut="mod+alt+i"
                  >
                    显示检查器(I)
                  </MenuCheck>
                </>
              ),
            },
            { label: "窗口(W)", disabled: true, content: null },
            {
              label: "帮助(H)",
              content: (
                <>
                  <MenuItem onSelect={() => setLast("使用说明")}>使用说明(H)</MenuItem>
                  <MenuItem shortcut="mod+shift+p" onSelect={() => setLast("命令面板")}>
                    命令面板(P)
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem onSelect={() => setLast("检查更新")}>检查更新(U)</MenuItem>
                  <MenuItem onSelect={() => setLast("关于")}>关于(A)</MenuItem>
                </>
              ),
            },
          ]}
        />
      </Row>
      <Row label="走一遍">
        <textarea
          aria-label="正文"
          defaultValue="光标停在这里，按一下 Alt，或者按 Alt+F"
          className="w-80 rounded-ui-md bg-ui-bg-sunken px-3 py-2 text-ui-sm"
        />
        <TextField
          ref={search}
          label="查找"
          description="选“编辑”里的“查找”，焦点到这里"
          on="page"
          className="w-60"
        />
        <span className="text-ui-sm text-ui-text-secondary">刚才选了：{last}</span>
      </Row>
    </>
  );
}
