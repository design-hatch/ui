import { type ComponentType, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { SocialLoginButton } from "@/components/ui/social-login-button";
import { WechatLogo } from "@/components/ui/social-logo";
import { Text } from "@/components/ui/text";
import { TopBar } from "@/components/ui/top-bar";
import { useSides } from "@/components/ui/use-sides";
import { AgreementRow, FailureBanner } from "./account-frame";
import type { Agreement } from "./onboarding";
import { attempt, type Outcome } from "./attempt";

/** 设计稿“账号_选登录方式”：没有账号的，用哪一种登录都会自动注册 */
export function LoginMethodsPage({
  appName,
  onClose,
  onOpenAgreement,
  onPhone,
  onWechat,
  onEmail,
  onApple,
  AppleButton,
}: {
  appName: string;
  onClose: () => void;
  onOpenAgreement: (agreement: Agreement) => void;
  onPhone: () => void;
  /** 成功以后由外面离开这一页，用户自己取消也当作成功。手机上没装微信就不传，不显示这个按钮 */
  onWechat?: () => Outcome;
  onEmail: () => void;
  onApple?: () => Outcome;
  /** 系统提供的 Apple 登录按钮，高 56。只有 iOS 有，别的系统不传 */
  AppleButton?: ComponentType<{ onPress: () => void }>;
}) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const [agreed, setAgreed] = useState(false);
  const [missing, setMissing] = useState(false);
  const [waiting, setWaiting] = useState<"wechat" | "apple">();
  const [failure, setFailure] = useState<string>();

  /** 没勾选也能点，点了先提示勾选 */
  const pick = (go: () => void) => () => {
    if (waiting) return;
    if (agreed) go();
    else setMissing(true);
  };
  /** 跳到别的应用或系统的登录窗口，等它回来 */
  const visit = (method: "wechat" | "apple", run: () => Outcome) =>
    pick(async () => {
      setFailure(undefined);
      setWaiting(method);
      setFailure(await attempt(run, "没有登录成功，请重试"));
      setWaiting(undefined);
    });

  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar leading={{ icon: CloseIcon, label: "关闭", onPress: onClose }} />
      <View className="flex-1 items-center justify-center gap-3" style={sides}>
        <BrandLogo />
        <Text accessibilityRole="header" className="text-ui-2xl font-bold text-ui-text-primary">
          {appName}
        </Text>
      </View>
      <View className="gap-3" style={{ ...sides, paddingBottom: insets.bottom + 8 }}>
        <View>
          <FailureBanner failure={failure} />
          <AgreementRow
            centered
            agreed={agreed}
            onChange={setAgreed}
            missing={missing && !agreed}
            onOpen={onOpenAgreement}
          />
        </View>
        <Button size="xl" label="手机号登录" onPress={pick(onPhone)} />
        {onWechat && (
          <SocialLoginButton
            logo={WechatLogo}
            label="微信登录"
            loading={waiting === "wechat"}
            onPress={visit("wechat", onWechat)}
          />
        )}
        {AppleButton && onApple && <AppleButton onPress={visit("apple", onApple)} />}
        <Button variant="ghost" label="用邮箱登录" onPress={pick(onEmail)} />
      </View>
    </View>
  );
}
