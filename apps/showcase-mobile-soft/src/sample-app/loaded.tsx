import type { ReactNode } from "react";
import { View } from "react-native";
import { Skeleton } from "@ui/mobile-soft/skeleton";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { LoadFailedPage } from "../layouts/load-failed";
import { useLoad } from "./network";

/** 打开时要等内容的列表页：先显示骨架屏，没拿到换成整页状态。name 是哪一份内容，拿到过的不用再等 */
export function Loaded({
  name,
  title,
  onBack,
  children,
}: {
  name: string;
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  const { status, offline, load } = useLoad(name);
  const sides = useSides(16);
  if (status === "done") return children;
  if (status === "failed")
    return <LoadFailedPage title={title} offline={offline} onBack={onBack} onRetry={load} />;
  return (
    <View className="flex-1 bg-soft-bg-surface">
      <TopBar surface="surface" title={title} leading={<TopBarBack onPress={onBack} />} />
      <View className="pt-4" style={sides}>
        <Skeleton type="list" />
      </View>
    </View>
  );
}
