import { useState } from "react";
import { Button } from "@ui/mobile-soft/button";
import { MapPinIcon } from "@ui/mobile-soft/icons";
import { PermissionNotice } from "@ui/mobile-soft/permission-notice";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

export function PermissionNoticeDemo() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Section title="权限提示条">
        <Text className="text-soft-xs text-soft-text-secondary">
          只用于 Android，和系统授权框一起出现、一起消失。示例里没有授权框，停 3 秒
        </Text>
        <Button
          variant="elevated"
          label="申请位置权限"
          className="self-start"
          onPress={() => setVisible(true)}
        />
      </Section>
      <PermissionNotice
        visible={visible}
        onShown={() => setTimeout(() => setVisible(false), 3000)}
        icon={MapPinIcon}
        title="位置权限使用说明"
        description="用于显示附近的内容。不允许也能使用，可以手动选择城市。"
        testID="permission-notice"
      />
    </>
  );
}
