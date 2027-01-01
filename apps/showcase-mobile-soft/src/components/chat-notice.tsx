import { usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { cx } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Text } from "@ui/mobile-soft/text";

export type ChatNoticeProps = {
  text: string;
  /** 只用来排布 */
  className?: string;
  testID?: string;
} &
  /** 时间，相邻两条消息间隔超过 5 分钟时显示 */
  (
    | { type?: "time" }
    /** 系统消息，例如“客服小林已接入” */
    | { type: "system" }
    /** 需要用户处理的，白底表示可以点 */
    | {
        type: "action";
        /** 写具体动作，例如“评价服务” */
        action: string;
        onPress: () => void;
      }
  );

/** 会话提示 ChatNotice：居中显示时间和系统消息，不算任何一方发的 */
export function ChatNotice(props: ChatNoticeProps) {
  const { text, className, testID } = props;
  const action = usePressable(
    props.type === "action" ? { onPress: props.onPress, label: `${text}，${props.action}` } : {},
  );

  if (props.type === "action") {
    return (
      <View className={cx("flex-row justify-center", className)}>
        <Pressable {...action.props} testID={testID} className="shrink">
          {({ pressed }) => (
            <View className="flex-row items-center gap-2 rounded-soft-full bg-soft-bg-raised px-3 py-1 shadow-soft-sm">
              <PressLayer pressed={pressed} className="rounded-soft-full" />
              <Text className="shrink text-soft-sm text-soft-text-secondary">{text}</Text>
              <Text className="text-soft-sm font-soft-semibold text-soft-brand-text">
                {props.action}
              </Text>
            </View>
          )}
        </Pressable>
      </View>
    );
  }
  return (
    <View className={cx("flex-row justify-center", className)} testID={testID}>
      {props.type === "system" ? (
        <View className="shrink rounded-soft-full bg-soft-bg-sunken px-3 py-1">
          <Text className="text-center text-soft-sm text-soft-text-secondary">{text}</Text>
        </View>
      ) : (
        <Text className="text-soft-xs text-soft-text-secondary">{text}</Text>
      )}
    </View>
  );
}
