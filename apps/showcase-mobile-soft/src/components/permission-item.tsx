import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { ChevronRightIcon } from "@ui/mobile-soft/icons";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { ListRow } from "@ui/mobile-soft/list";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Text } from "@ui/mobile-soft/text";

// 这个应用里一项权限的那一行，用组件库的 ListRow 拼的：前面图标，中间名称和用途，右边随状态换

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

/** 比普通的两行矮一点：上下各留 12，两行字之间不隔开 */
const ROW = { box: "min-h-17 py-3", content: "gap-0" };

/**
 * 权限项 PermissionItem：放在权限引导和隐私设置里，一项一个权限。
 * 自己没有底色，几项合在一个 ListGroup 里，中间的分割线缩进 50
 */
export function PermissionItem(props: PermissionItemProps) {
  const { icon: Icon, title, description, testID } = props;
  const iconColor = useColor("text-secondary");
  const chevronColor = useColor("text-tertiary");

  const leading = <Icon size={22} color={iconColor} />;
  const text = (
    <>
      <Text className="text-soft-lg text-soft-text-primary">{title}</Text>
      <Text className="text-soft-sm text-soft-text-secondary">{description}</Text>
    </>
  );

  if (props.state === "denied") {
    return (
      <ListRow
        leading={leading}
        trailing={
          <View className="flex-row items-center gap-1">
            <Text className="text-soft-sm text-soft-text-secondary">去设置</Text>
            <ChevronRightIcon size={16} color={chevronColor} />
          </View>
        }
        onPress={props.onOpenSettings}
        classNames={ROW}
        testID={testID}
      >
        {text}
      </ListRow>
    );
  }
  if (props.state === "granted") {
    return (
      <ListRow
        leading={leading}
        trailing={
          <View className="flex-row items-center gap-1">
            <StatusIcon tone="success" size={16} />
            <Text className="text-soft-sm text-soft-success-text">已允许</Text>
          </View>
        }
        // 右边只是图标和文字，整行念成一句
        readAsOne
        classNames={ROW}
        testID={testID}
      >
        {text}
      </ListRow>
    );
  }
  return (
    <ListRow
      leading={leading}
      trailing={<Button variant="secondary" size="sm" label="开启" onPress={props.onRequest} />}
      classNames={ROW}
      testID={testID}
    >
      {/* 名称和用途合成一句，和按钮分开念，不然读屏操作不到按钮 */}
      <View accessible>{text}</View>
    </ListRow>
  );
}
