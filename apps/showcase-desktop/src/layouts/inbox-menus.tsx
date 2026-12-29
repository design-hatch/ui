import { Link, Mail, MessageCircle, Share2 } from "lucide-react";
import {
  MenuCheck,
  MenuChoices,
  MenuDivider,
  MenuGroup,
  MenuItem,
  MenuSub,
} from "@/components/ui/dropdown-menu";
import { type Actions, CommandItems } from "./commands";
import {
  type DocumentSort,
  firstDirection,
  hasFilter,
  NO_FILTER,
  type SortKey,
  STATUSES,
  toggled,
} from "./documents";
import type { InboxFilter } from "./use-inbox";

/** 筛选：几项可以一起勾，勾的时候菜单不收起 */
export function FilterMenu({
  filter,
  onFilterChange,
  owners,
}: {
  filter: InboxFilter;
  onFilterChange: (filter: InboxFilter) => void;
  owners: readonly string[];
}) {
  return (
    <>
      <MenuGroup title="状态">
        {STATUSES.map((status) => (
          <MenuCheck
            key={status}
            keepOpen
            checked={filter.statuses.includes(status)}
            onCheckedChange={() =>
              onFilterChange({ ...filter, statuses: toggled(filter.statuses, status) })
            }
          >
            {status}
          </MenuCheck>
        ))}
      </MenuGroup>
      {/* 还没加载出来、一份都没有时，不知道有哪些人 */}
      {owners.length > 0 && (
        <MenuGroup title="负责人">
          {owners.map((owner) => (
            <MenuCheck
              key={owner}
              keepOpen
              checked={filter.owners.includes(owner)}
              onCheckedChange={() =>
                onFilterChange({ ...filter, owners: toggled(filter.owners, owner) })
              }
            >
              {owner}
            </MenuCheck>
          ))}
        </MenuGroup>
      )}
      <MenuDivider />
      <MenuItem
        disabled={!hasFilter({ ...filter, query: "" })}
        onSelect={() => onFilterChange(NO_FILTER)}
      >
        清空筛选
      </MenuItem>
    </>
  );
}

const KEYS = [
  { value: "modified", label: "修改时间" },
  { value: "name", label: "名称" },
  { value: "size", label: "大小" },
] as const;

/** 顺序怎么叫，跟着排序方式变 */
const DIRECTIONS: Record<SortKey, Record<DocumentSort["direction"], string>> = {
  modified: { desc: "从新到旧", asc: "从旧到新" },
  size: { desc: "从大到小", asc: "从小到大" },
  name: { asc: "从 A 到 Z", desc: "从 Z 到 A" },
  owner: { asc: "从 A 到 Z", desc: "从 Z 到 A" },
  status: { asc: "没处理的在前", desc: "没处理的在后" },
};

/** 排序。点表头排了别的列时，排序方式里没有打勾的 */
export function SortMenu({
  sort,
  onSortChange,
}: {
  sort: DocumentSort;
  onSortChange: (sort: DocumentSort) => void;
}) {
  const names = DIRECTIONS[sort.key];
  const first = firstDirection(sort.key);
  const order = first === "desc" ? (["desc", "asc"] as const) : (["asc", "desc"] as const);
  return (
    <>
      <MenuChoices
        title="排序方式"
        options={KEYS}
        value={KEYS.find(({ value }) => value === sort.key)?.value}
        onValueChange={(key) => onSortChange({ key, direction: firstDirection(key) })}
      />
      <MenuChoices
        title="顺序"
        options={order.map((value) => ({ value, label: names[value] }))}
        value={sort.direction}
        onValueChange={(direction) => onSortChange({ ...sort, direction })}
      />
    </>
  );
}

/** 右键和行尾“更多”是同一份。只对选中的那几份，做不了的置灰 */
export function DocumentMenu({
  actions,
  offline = false,
  onShare,
}: {
  actions: Actions;
  /** 没有连接到网络，分享不了 */
  offline?: boolean;
  onShare: (to: "link" | "mail" | "chat") => void;
}) {
  return (
    <CommandItems
      icons
      actions={actions}
      groups={[
        ["open", "open-window"],
        [
          "rename",
          "duplicate",
          <MenuSub
            key="share"
            icon={Share2}
            label="分享到"
            disabled={offline}
            detail={offline ? "联网后可用" : undefined}
          >
            <MenuItem icon={Link} onSelect={() => onShare("link")}>
              复制链接
            </MenuItem>
            <MenuItem icon={Mail} onSelect={() => onShare("mail")}>
              邮件
            </MenuItem>
            <MenuItem icon={MessageCircle} onSelect={() => onShare("chat")}>
              会话
            </MenuItem>
          </MenuSub>,
          "info",
        ],
        ["delete"],
      ]}
    />
  );
}
