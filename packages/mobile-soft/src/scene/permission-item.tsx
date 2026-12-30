import { Pressable, View } from "react-native";
import { Button } from "@/components/ui/button";
import { ChevronRightIcon } from "@/components/ui/icons";
import { type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { StatusIcon } from "@/components/ui/status-icon";
import { Text } from "@/components/ui/text";

export type PermissionItemProps = {
  icon: IconComponent;
  /** 权限的名称，例如“位置” */
  title: string;
  /** 用来做什么 */
  description: string;
  testID?: string;
} & (
  | {
      /** 未申请 */
      state?: "ask";
      /** 点“开启”，在这里申请权限 */
      onRequest: () => void;
    }
  /** 已允许 */
  | { state: "granted" }
  | {
      /** 已拒绝 */
      state: "denied";
      /** 点整行去系统设置 */
      onOpenSettings: () => void;
    }
);

/**
 * 权限项 PermissionItem：放在权限引导和隐私设置里，一项一个权限。
 * 自己没有底色，几项合在一个 ListGroup 里，中间用 inset-icon 的分割线
 */
export function PermissionItem(props: PermissionItemProps) {
  const { icon: Icon, title, description, testID } = props;
  const iconColor = useColor("text-secondary");
  const chevronColor = useColor("text-tertiary");

  const info = (
    <>
      <Icon size={22} color={iconColor} />
      <View className="flex-1">
        <Text className="text-ui-lg text-ui-text-primary">{title}</Text>
        <Text className="text-ui-sm text-ui-text-secondary">{description}</Text>
      </View>
    </>
  );
  const row = "min-h-17 flex-row items-center gap-3 px-4 py-3";

  if (props.state === "denied") {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}，${description}，已关闭`}
        accessibilityHint="去系统设置里打开"
        onPress={props.onOpenSettings}
        testID={testID}
      >
        {({ pressed }) => (
          <View className={row}>
            <PressLayer pressed={pressed} />
            {info}
            <View className="flex-row items-center gap-1">
              <Text className="text-ui-sm text-ui-text-secondary">去设置</Text>
              <ChevronRightIcon size={16} color={chevronColor} />
            </View>
          </View>
        )}
      </Pressable>
    );
  }
  if (props.state === "granted") {
    return (
      <View accessible testID={testID} className={row}>
        {info}
        <View className="flex-row items-center gap-1">
          <StatusIcon tone="success" size={16} />
          <Text className="text-ui-sm text-ui-success-text">已允许</Text>
        </View>
      </View>
    );
  }
  return (
    <View testID={testID} className={row}>
      {/* 说明和按钮分开念，不然读屏操作不到按钮 */}
      <View accessible className="flex-1 flex-row items-center gap-3">
        {info}
      </View>
      <Button variant="secondary" size="sm" label="开启" onPress={props.onRequest} />
    </View>
  );
}
