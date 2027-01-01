import { SearchX } from "lucide-react";
import { Button } from "@ui/desktop/button";
import { EmptyState } from "@ui/desktop/empty-state";

export type NoResultProps = {
  /** 搜的是什么。只开了筛选、没在搜索时是空的 */
  query: string;
  /** 开着筛选 */
  filtering?: boolean;
  onClearFilter?: () => void;
  onClearQuery?: () => void;
  /** 只在这一处里搜的，点了到全部内容里去搜。搜的已经是全部时不传 */
  onSearchAll?: () => void;
  /** 放在窄的列表里：小一号，按钮换成文字按钮 */
  small?: boolean;
  className?: string;
};

/**
 * 没有结果：写出搜的是什么，方便发现打错字。按钮只有一个：开着筛选时先清空筛选，搜索词留着；
 * 没有筛选时到全部内容里搜，搜的已经是全部的就清空搜索
 */
export function NoResult({
  query,
  filtering = false,
  onClearFilter,
  onClearQuery,
  onSearchAll,
  small = false,
  className,
}: NoResultProps) {
  const [label, onClick] = filtering
    ? ["清空筛选", onClearFilter]
    : onSearchAll
      ? ["在全部内容里搜索", onSearchAll]
      : ["清空搜索", onClearQuery];
  const button = small ? (
    <Button variant="ghost" size="sm" onClick={onClick}>
      {label}
    </Button>
  ) : (
    <Button variant="secondary" onClick={onClick}>
      {label}
    </Button>
  );
  return (
    <EmptyState
      // 按钮换了就整块换新的，不然点完“清空筛选”，焦点和第二下点击会落在换上来的“清空搜索”上
      key={label}
      icon={SearchX}
      size={small ? "sm" : "md"}
      announce
      title={query ? `没有找到“${query}”` : "没有找到匹配的内容"}
      message={small ? button : filtering ? "换个关键词，或清空筛选条件。" : "换个关键词试试。"}
      actions={!small && button}
      className={className}
    />
  );
}
