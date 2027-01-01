import {
  PullRefresh as BasePullRefresh,
  type PullPhase,
  type PullRefreshProps as BasePullRefreshProps,
} from "@ui/base-native/pull-refresh";
import { View } from "react-native";
import { haptic } from "@ui/base-native/haptics";
import { ArrowDownIcon, ArrowUpIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { ListStatus } from "../parts/list-status";
import { motion } from "../common/motion";
import { Spinner } from "../feedback/spinner";
import { StatusIcon } from "../feedback/status-icon";

/** 提示那一行的高度，和 ListStatus 一样。拉开超过这么多就可以松手 */
const OPEN = 56;

const LABELS: Record<PullPhase, string> = {
  pulling: "下拉刷新",
  ready: "松开刷新",
  refreshing: "正在刷新…",
  success: "已更新",
  error: "刷新失败，请重试",
};

export type PullRefreshProps = Omit<
  BasePullRefreshProps,
  "motion" | "statusHeight" | "status" | "onReady" | "onRefresh"
> & {
  /**
   * 松手以后调用。返回的 Promise 完成就显示“已更新”，出错就显示“刷新失败”。
   * TanStack Query 的 refetch 默认出错也算完成，要写成 refetch({ throwOnError: true })
   */
  onRefresh: () => Promise<unknown>;
  /** 一打开就刷新一次：先显示上次的内容，同时去拿新的 */
  defaultRefreshing?: boolean;
  /** 外框的排布和底色，例如 bg-soft-bg-surface */
  className?: string;
};

/**
 * 下拉刷新 PullRefresh：代替 ScrollView，要放在有固定高度的地方。FlatList 传 onRefresh 就会自带。
 * 刷新时原来的内容保留
 */
export function PullRefresh({ className, ...props }: PullRefreshProps) {
  return (
    <View className={cx("flex-1 overflow-hidden", className)}>
      <BasePullRefresh
        {...props}
        motion={motion}
        statusHeight={OPEN}
        status={(phase) => <Status phase={phase} />}
        onReady={() => haptic("threshold")}
      />
    </View>
  );
}

type StatusProps = {
  /** 下拉到哪一步，决定显示的图标和文字 */
  phase: PullPhase;
};

function Status({ phase }: StatusProps) {
  const arrow = useColor(phase === "ready" ? "brand-text" : "text-secondary");
  const spinner = useColor("border-selected");
  const label = LABELS[phase];
  if (phase === "success" || phase === "error") {
    return <ListStatus icon={<StatusIcon tone={phase} size={20} />} tone={phase} label={label} />;
  }
  if (phase === "refreshing") {
    return <ListStatus icon={<Spinner size={20} color={spinner} />} label={label} />;
  }
  return phase === "ready" ? (
    <ListStatus icon={<ArrowUpIcon size={20} color={arrow} />} tone="brand" label={label} />
  ) : (
    <ListStatus icon={<ArrowDownIcon size={20} color={arrow} />} label={label} />
  );
}
