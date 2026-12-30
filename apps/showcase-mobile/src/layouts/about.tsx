import { View } from "react-native";
import { BrandLogo } from "@ui/mobile-soft/brand-logo";
import { FileTextIcon, RefreshIcon } from "@ui/mobile-soft/icons";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Text } from "@ui/mobile-soft/text";
import { FileLockIcon, MailIcon } from "../sample-icons";
import type { Agreement } from "./onboarding";
import { SettingsFrame } from "./settings-frame";

/** 设计稿“设置_关于” */
export function AboutPage({
  appName,
  version,
  newVersion,
  email,
  notices,
  onBack,
  onUpdate,
  onOpenAgreement,
  onContact,
}: {
  appName: string;
  /** 例如 2.4.0 */
  version: string;
  /** 有新版时写它的版本号，点一下直接更新 */
  newVersion?: string;
  email: string;
  /** 页尾，一行一条，例如版权和备案号 */
  notices: readonly string[];
  onBack: () => void;
  /** 有新版就去更新，没有就再检查一次 */
  onUpdate: () => void;
  onOpenAgreement: (agreement: Agreement) => void;
  onContact: () => void;
}) {
  return (
    <SettingsFrame title="关于" onBack={onBack}>
      <View className="items-center gap-3 pb-2 pt-4">
        <BrandLogo />
        <View className="items-center">
          <Text
            accessibilityRole="header"
            className="text-center text-soft-2xl font-bold text-soft-text-primary"
          >
            {appName}
          </Text>
          <Text className="text-soft-md text-soft-text-secondary">{`版本 ${version}`}</Text>
        </View>
      </View>
      <ListGroup divider="inset-icon">
        <ListItem
          icon={RefreshIcon}
          title="检查更新"
          value={newVersion ?? "已是最新"}
          onPress={onUpdate}
        />
        <ListItem icon={FileTextIcon} title="用户协议" onPress={() => onOpenAgreement("terms")} />
        <ListItem icon={FileLockIcon} title="隐私政策" onPress={() => onOpenAgreement("privacy")} />
        <ListItem icon={MailIcon} title="联系我们" value={email} onPress={onContact} />
      </ListGroup>
      <View className="mt-auto items-center gap-1 py-2">
        {notices.map((notice) => (
          <Text key={notice} className="text-center text-soft-xs text-soft-text-secondary">
            {notice}
          </Text>
        ))}
      </View>
    </SettingsFrame>
  );
}
