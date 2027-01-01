import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@ui/mobile-soft/button";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { CloseIcon } from "@ui/mobile-soft/icons";
import { SocialLoginButton } from "../components/social-login-button";
import { WechatLogo } from "../components/social-logo";
import { Text } from "@ui/mobile-soft/text";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { AgreementRow, FailureBanner } from "./account-frame";
import { BrandLogo } from "./brand-logo";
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
}: {
  appName: string;
  onClose: () => void;
  onOpenAgreement: (agreement: Agreement) => void;
  onPhone: () => void;
  /** 成功以后由外面离开这一页，用户自己取消也当作成功。手机上没装微信就不传，不显示这个按钮 */
  onWechat?: () => Outcome;
  onEmail: () => void;
}) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const [agreed, setAgreed] = useState(false);
  const [missing, setMissing] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failure, setFailure] = useState<string>();

  /** 没勾选也能点，点了先提示勾选 */
  const pick = (go: () => void) => () => {
    if (waiting) return;
    if (agreed) go();
    else setMissing(true);
  };
  /** 跳到别的应用，等它回来 */
  const visit = (run: () => Outcome) =>
    pick(async () => {
      setFailure(undefined);
      setWaiting(true);
      setFailure(await attempt(run, "没有登录成功，请重试"));
      setWaiting(false);
    });

  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar leading={<IconButton icon={CloseIcon} label="关闭" onPress={onClose} />} />
      <View className="flex-1 items-center justify-center gap-3" style={sides}>
        <BrandLogo />
        <Text accessibilityRole="header" className="text-soft-2xl font-bold text-soft-text-primary">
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
            loading={waiting}
            onPress={visit(onWechat)}
          />
        )}
        <Button variant="ghost" label="用邮箱登录" onPress={pick(onEmail)} />
      </View>
    </View>
  );
}
