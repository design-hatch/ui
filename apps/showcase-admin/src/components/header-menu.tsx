import { ArrowDown, ArrowUp, EyeOff, ListFilter, Pin, PinOff } from "lucide-react";
import { useRef } from "react";
import { DropdownMenu, MenuChoices, MenuDivider, MenuItem } from "@ui/admin/dropdown-menu";
import { ColumnMenuButton } from "@ui/admin/table";

type Props = {
  /** 这一列的名称，读屏用 */
  title: string;
  /** 现在按这一列怎么排。没按它排时不传 */
  sort?: "asc" | "desc";
  /** 传了才有升序、降序 */
  onSortChange?: (sort: "asc" | "desc") => void;
  /** 传了才有“筛选”，一般是在筛选条件栏里加上这一列 */
  onFilter?: () => void;
  pinned?: boolean;
  /** 传了才能固定在左侧 */
  onPinnedChange?: (pinned: boolean) => void;
  /** 传了才能隐藏 */
  onHide?: () => void;
};

const DIRECTIONS = [
  { value: "asc", label: "升序排列", icon: ArrowUp },
  { value: "desc", label: "降序排列", icon: ArrowDown },
] as const;

/** 表头菜单 HeaderMenu：放进 TableColumn 的 menu */
export function HeaderMenu({
  title,
  sort,
  onSortChange,
  onFilter,
  pinned = false,
  onPinnedChange,
  onHide,
}: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <DropdownMenu align="end" width="sm" trigger={<ColumnMenuButton ref={trigger} title={title} />}>
      {onSortChange && (
        <MenuChoices options={DIRECTIONS} value={sort} onValueChange={onSortChange} />
      )}
      {onSortChange && (onFilter || onPinnedChange || onHide) && <MenuDivider />}
      {onFilter && (
        <MenuItem icon={ListFilter} onSelect={onFilter}>
          筛选
        </MenuItem>
      )}
      {onPinnedChange && (
        <MenuItem icon={pinned ? PinOff : Pin} onSelect={() => onPinnedChange(!pinned)}>
          {pinned ? "取消固定" : "固定在左侧"}
        </MenuItem>
      )}
      {onHide && (
        <MenuItem
          icon={EyeOff}
          onSelect={() => {
            // 这一列连同按钮都会消失，焦点交给表格
            const table = trigger.current?.closest("table");
            onHide();
            requestAnimationFrame(() => {
              if (document.activeElement === document.body) table?.focus();
            });
          }}
        >
          隐藏此列
        </MenuItem>
      )}
    </DropdownMenu>
  );
}
