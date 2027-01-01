import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { Spinner } from "@ui/mobile-soft/spinner";
import { Text } from "@ui/mobile-soft/text";

type Action = { label: string; onPress?: () => void };

export type PlaceCardProps = {
  /** 地点的名称。正在获取地址时可以不传 */
  title?: string;
  /** 地址 */
  description?: string;
  /** 查看地点时写有多远，例如“步行 6 分钟，450 米” */
  distance?: string;
  /** 选位置时地图停下来、正在查地址：内容换成加载，主要按钮先不能点 */
  locating?: boolean;
  /** 查看地点时例如“去这里”，选位置时是“使用这个位置” */
  primary: Action;
  /** 查看地点时放在左边，例如“打电话” */
  secondary?: Action;
  /** 只用来排布。浮在地图底部，左右各留 16，不遮住服务商的标志 */
  className?: string;
  testID?: string;
};

/** 地点卡片 PlaceCard：点标记后显示这个地点；拖动地图选位置时显示停在哪里，地址跟着更新 */
export function PlaceCard({
  title,
  description,
  distance,
  locating = false,
  primary,
  secondary,
  className,
  testID,
}: PlaceCardProps) {
  const spinnerColor = useColor("text-secondary");
  return (
    <View
      testID={testID}
      className={cx("gap-4 rounded-soft-3xl bg-soft-bg-raised p-4 shadow-soft-lg", className)}
    >
      {/* 名称加地址正好高 46，加载时占一样高，卡片不会跳 */}
      <View accessibilityLiveRegion="polite" className="min-h-[46px] justify-center">
        {locating ? (
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="正在获取地址…"
            className="flex-row items-center gap-2"
          >
            <Spinner size={20} color={spinnerColor} />
            <Text className="shrink text-soft-md text-soft-text-secondary">正在获取地址…</Text>
          </View>
        ) : (
          <View accessible className="gap-0.5">
            <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">{title}</Text>
            {description !== undefined && (
              <Text className="text-soft-sm text-soft-text-secondary">{description}</Text>
            )}
            {distance !== undefined && (
              <Text className="text-soft-sm text-soft-text-secondary">{distance}</Text>
            )}
          </View>
        )}
      </View>
      <View className="flex-row gap-3">
        {secondary && <Button variant="secondary" {...secondary} className="flex-1" />}
        <Button {...primary} disabled={locating} className="flex-1" />
      </View>
    </View>
  );
}
