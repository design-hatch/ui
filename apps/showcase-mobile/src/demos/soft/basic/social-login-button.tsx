import { type ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import { SocialLoginButton } from "@ui/mobile-soft/social-login-button";
import { WechatLogo } from "@ui/mobile-soft/social-logo";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      {children}
    </View>
  );
}

export function SocialLoginButtonDemo() {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, [loading]);
  const wechat = { logo: WechatLogo, label: "微信登录" };
  const start = () => setLoading(true);
  return (
    <Section title="第三方登录按钮">
      <Labeled label="带文字，点了加载 3 秒">
        <SocialLoginButton {...wechat} loading={loading} onPress={start} testID="social-label" />
      </Labeled>
      <Labeled label="只有标志">
        <View className="flex-row">
          <SocialLoginButton
            {...wechat}
            type="icon"
            loading={loading}
            onPress={start}
            testID="social-icon"
          />
        </View>
      </Labeled>
      <Labeled label="一直在加载">
        <View className="flex-row items-center gap-4">
          <SocialLoginButton {...wechat} loading className="flex-1" />
          <SocialLoginButton {...wechat} type="icon" loading />
        </View>
      </Labeled>
    </Section>
  );
}
