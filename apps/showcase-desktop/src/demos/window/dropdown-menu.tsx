import {
  ArrowDownUp,
  Columns3,
  FilePlus,
  FolderPlus,
  Import,
  LayoutTemplate,
  LogOut,
  Plus,
  Settings,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import {
  DropdownMenu,
  MenuCheck,
  MenuChoices,
  MenuDivider,
  MenuItem,
  MenuSub,
} from "@ui/desktop/dropdown-menu";
import { MenuAccount } from "../../components/app-sidebar";
import { Row } from "../../row";

const DROPDOWN_SORTS = [
  { value: "time", label: "修改时间" },
  { value: "name", label: "名称" },
  { value: "size", label: "大小" },
] as const;
const DROPDOWN_ORDERS = [
  { value: "desc", label: "从新到旧" },
  { value: "asc", label: "从旧到新" },
] as const;

export function DropdownMenuDemo() {
  const [last, setLast] = useState("还没选");
  const [sort, setSort] = useState<string>("time");
  const [order, setOrder] = useState<string>("desc");
  const [columns, setColumns] = useState({ 状态: true, 负责人: true, 大小: false });
  return (
    <>
      <Row label="新建">
        <DropdownMenu trigger={<Button icon={Plus}>新建</Button>}>
          <MenuItem icon={FilePlus} shortcut="mod+n" onSelect={() => setLast("新建文档")}>
            新建文档
          </MenuItem>
          <MenuItem icon={FolderPlus} shortcut="mod+shift+n" onSelect={() => setLast("新建文件夹")}>
            新建文件夹
          </MenuItem>
          <MenuDivider />
          <MenuItem icon={Import} shortcut="mod+o" onSelect={() => setLast("从文件导入")}>
            从文件导入
          </MenuItem>
          <MenuItem icon={LayoutTemplate} trailing="还没有模板" disabled>
            从模板创建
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
        </DropdownMenu>
        <span className="text-ui-sm text-ui-text-secondary">刚才选了：{last}</span>
      </Row>
      <Row label="排序">
        <DropdownMenu
          width="sm"
          trigger={
            <Button variant="secondary" icon={ArrowDownUp}>
              排序
            </Button>
          }
        >
          <MenuChoices
            title="排序方式"
            options={DROPDOWN_SORTS}
            value={sort}
            onValueChange={setSort}
          />
          <MenuChoices
            title="顺序"
            options={DROPDOWN_ORDERS}
            value={order}
            onValueChange={setOrder}
          />
        </DropdownMenu>
      </Row>
      <Row label="显示哪些列">
        <DropdownMenu
          width="sm"
          trigger={
            <Button variant="secondary" icon={Columns3}>
              列
            </Button>
          }
        >
          {Object.entries(columns).map(([name, shown]) => (
            <MenuCheck
              key={name}
              keepOpen
              checked={shown}
              onCheckedChange={(next) => setColumns({ ...columns, [name]: next })}
            >
              {name}
            </MenuCheck>
          ))}
        </DropdownMenu>
      </Row>
      <Row label="账号">
        <DropdownMenu width="lg" trigger={<Button variant="secondary">张三</Button>}>
          <MenuAccount name="张三" email="name@example.com" />
          <MenuDivider />
          <MenuItem icon={User}>个人资料</MenuItem>
          <MenuItem icon={Settings} shortcut="mod+,">
            偏好设置
          </MenuItem>
          <MenuSub icon={Users} label="切换账号">
            <MenuItem>李四</MenuItem>
            <MenuItem>王五</MenuItem>
            <MenuDivider />
            <MenuItem icon={Plus}>添加账号</MenuItem>
          </MenuSub>
          <MenuDivider />
          <MenuItem icon={LogOut} danger>
            退出登录
          </MenuItem>
        </DropdownMenu>
      </Row>
    </>
  );
}
