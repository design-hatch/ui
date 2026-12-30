import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { MapPinIcon, MapPinOffIcon } from "@ui/mobile-soft/icons";
import { PermissionSheet } from "@ui/mobile-soft/permission-sheet";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../../section";

export function PermissionSheetDemo() {
  const [open, setOpen] = useState<"before" | "denied" | null>(null);
  const close = () => setOpen(null);
  return (
    <>
      <Section title="权限说明">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="申请前" onPress={() => setOpen("before")} />
          <Button variant="elevated" label="已拒绝" onPress={() => setOpen("denied")} />
        </View>
      </Section>
      <PermissionSheet
        visible={open === "before"}
        onClose={close}
        icon={MapPinIcon}
        title="显示附近的内容，需要你的位置"
        description="位置只在使用时读取，不会分享给其他人。接下来系统会请你确认。"
        onContinue={() => toast.text("这里弹出系统授权框")}
        testID="permission-before"
      />
      <PermissionSheet
        state="denied"
        visible={open === "denied"}
        onClose={close}
        icon={MapPinOffIcon}
        title="位置权限已关闭"
        description="在系统设置里打开后，才能显示附近的内容。也可以手动选择城市。"
        onOpenSettings={() => toast.text("这里打开系统设置")}
        fallback={{ label: "选择城市", onPress: () => toast.text("这里选择城市") }}
        testID="permission-denied"
      />
    </>
  );
}
