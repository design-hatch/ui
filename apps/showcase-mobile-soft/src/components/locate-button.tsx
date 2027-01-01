import { Pressable, View } from "react-native";
import { LocateFixedIcon, LocateIcon, LocateOffIcon } from "@ui/mobile-soft/icons";
import { spokenState } from "@ui/base-native/spoken";
import { cx, type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Spinner } from "@ui/mobile-soft/spinner";

/** active 地图中间就是我的位置，loading 正在定位，denied 没有定位权限 */
export type LocateButtonState = "default" | "active" | "loading" | "denied";

const LOOKS: Record<
  Exclude<LocateButtonState, "loading">,
  { icon: IconComponent; color: string; spoken?: string }
> = {
  default: { icon: LocateIcon, color: "text-primary" },
  active: { icon: LocateFixedIcon, color: "brand-text", spoken: "已在我的位置" },
  denied: { icon: LocateOffIcon, color: "text-secondary", spoken: "没有定位权限" },
};

export type LocateButtonProps = {
  /** 拖动地图以后、这次没有定位到时，改回 default */
  state?: LocateButtonState;
  /** 回到我的位置；denied 时打开权限说明 */
  onPress?: () => void;
  /** 只用来排布。固定在地图右下角、地点卡片上方 */
  className?: string;
  testID?: string;
};

/** 定位按钮 LocateButton：点了让地图回到我的位置。第一次点时才申请定位权限，不在打开应用时问 */
export function LocateButton({ state = "default", onPress, className, testID }: LocateButtonProps) {
  const loading = state === "loading";
  const { icon: Icon, color, spoken } = LOOKS[loading ? "default" : state];
  const iconColor = useColor(color);
  const spinnerColor = useColor("border-selected");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="回到我的位置"
      {...spokenState({ disabled: loading, busy: loading }, spoken)}
      disabled={loading}
      onPress={onPress}
      testID={testID}
      className={cx("h-12 w-12", className)}
    >
      {({ pressed }) => (
        <View className="flex-1 items-center justify-center rounded-soft-full bg-soft-bg-raised shadow-soft-md">
          <PressLayer pressed={pressed} className="rounded-soft-full" />
          {loading ? (
            <Spinner size={24} color={spinnerColor} />
          ) : (
            <Icon size={24} color={iconColor} />
          )}
        </View>
      )}
    </Pressable>
  );
}
