import {
  Archive,
  ChevronDown,
  Copy,
  Download,
  Ellipsis,
  Folder,
  LogOut,
  Pencil,
  Sun,
  Trash2,
  User,
} from "lucide-react";
import { useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { Button } from "@ui/admin/button";
import {
  DropdownMenu,
  MenuCheck,
  MenuChoices,
  MenuDivider,
  MenuItem,
  MenuSub,
} from "@ui/admin/dropdown-menu";
import { IconButton } from "@ui/admin/icon-button";
import { toast } from "@ui/admin/toast";
import { MenuAccount } from "../../components/account-button";
import { Row } from "../../row";

const pick = (label: string) => () => toast.text(`点了“${label}”`);
const SIZES = [
  { value: "sm", label: "紧凑" },
  { value: "md", label: "默认" },
] as const;

export function DropdownMenuDemo() {
  const [size, setSize] = useState<"sm" | "md">("md");
  const [shown, setShown] = useState(true);
  return (
    <>
      <Row label="操作">
        <DropdownMenu trigger={<IconButton icon={Ellipsis} label="更多操作" variant="outline" />}>
          <MenuItem icon={Pencil} shortcut="e" onSelect={pick("编辑")}>
            编辑
          </MenuItem>
          <MenuItem icon={Copy} shortcut="mod+d" onSelect={pick("复制")}>
            复制
          </MenuItem>
          <MenuItem icon={Folder} disabled>
            移动到
          </MenuItem>
          <MenuSub icon={Download} label="导出为">
            <MenuItem onSelect={pick("Excel")}>Excel</MenuItem>
            <MenuItem onSelect={pick("CSV")}>CSV</MenuItem>
          </MenuSub>
          <MenuItem icon={Archive} onSelect={pick("归档")}>
            归档
          </MenuItem>
          <MenuDivider />
          <MenuItem icon={Trash2} danger onSelect={pick("删除")}>
            删除
          </MenuItem>
        </DropdownMenu>
      </Row>
      <Row label="选一项、多项">
        <DropdownMenu
          trigger={
            <Button variant="outline" trailingIcon={ChevronDown}>
              显示
            </Button>
          }
        >
          <MenuChoices title="行高" options={SIZES} value={size} onValueChange={setSize} />
          <MenuDivider />
          <MenuCheck checked={shown} onCheckedChange={setShown}>
            显示部门
          </MenuCheck>
          <MenuCheck checked disabled onCheckedChange={() => {}}>
            显示名称
          </MenuCheck>
        </DropdownMenu>
      </Row>
      <Row label="账号">
        <DropdownMenu
          width="lg"
          trigger={
            <button type="button" aria-label="账号，张三" className="rounded-ui-full">
              <Avatar name="张三" />
            </button>
          }
        >
          <MenuAccount name="张三" email="zhangsan@example.com" />
          <MenuItem icon={User}>个人设置</MenuItem>
          <MenuItem icon={Sun} trailing="浅色">
            外观
          </MenuItem>
          <MenuDivider />
          <MenuItem icon={LogOut}>退出登录</MenuItem>
        </DropdownMenu>
      </Row>
    </>
  );
}
