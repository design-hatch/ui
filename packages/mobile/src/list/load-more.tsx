import { Button } from "../basic/button";
import { ArrowUpIcon } from "../common/icons";
import { useColor } from "../common/lib";
import { ListStatus } from "../parts/list-status";
import { Spinner } from "../feedback/spinner";
import { StatusIcon } from "../feedback/status-icon";

/**
 * 列表底部加载到哪一步
 *
 * - `idle`：还能继续加载，写“上拉加载更多”
 * - `loading`：正在加载，显示转圈
 * - `end`：没有更多了
 * - `error`：这次没加载出来，可以点“重试”
 */
export type LoadMoreStatus = "idle" | "loading" | "end" | "error";

export type LoadMoreProps = {
  /** 加载到哪一步，决定这一行写什么 */
  status: LoadMoreStatus;
  /** 失败时点“重试”调用，已经加载的内容不变 */
  onRetry?: () => void;
};

/** 上拉加载 LoadMore：接在列表最后。FlatList 传 loadMore 就会自带；一条一张卡片的列表接在最后一张下面 */
export function LoadMore({ status, onRetry }: LoadMoreProps) {
  const color = useColor("text-secondary");

  if (status === "loading") {
    return <ListStatus icon={<Spinner size={20} color={color} />} label="正在加载…" />;
  }
  if (status === "end") return <ListStatus tone="tertiary" label="没有更多了" />;
  if (status === "error") {
    return (
      <ListStatus icon={<StatusIcon tone="error" size={20} />} tone="error" label="加载失败">
        {onRetry && <Button variant="ghost" size="sm" label="重试" onPress={onRetry} />}
      </ListStatus>
    );
  }
  return <ListStatus icon={<ArrowUpIcon size={20} color={color} />} label="上拉加载更多" />;
}
