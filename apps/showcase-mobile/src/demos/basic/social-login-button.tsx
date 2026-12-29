import {
  AppleAuthenticationButton,
  AppleAuthenticationButtonStyle,
  AppleAuthenticationButtonType,
  isAvailableAsync,
} from "expo-apple-authentication";
import { type ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import { SocialLoginButton } from "@/components/ui/social-login-button";
import { WechatLogo } from "@/components/ui/social-logo";
import { Text } from "@/components/ui/text";
import { Section } from "../../section";

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-ui-xs text-ui-text-secondary">{label}</Text>
      {children}
    </View>
  );
}

/**
 * 系统按钮上下各空出这么多没画满（iOS 27 上量的）。补上以后看得见的部分才是 56 高，和影子之间也没有缝；
 * 外面再垫白底，以后系统改了这个数也不会露出底色
 */
const APPLE_INSET = 4 / 3;

/**
 * Apple 登录用系统提供的按钮，标志和文字都由系统画。按设计稿高 56、胶囊形、白底黑字，深色下不变。
 * 只有 iOS 有，也没有只放标志的样式。这里只看样子，点了不会登录
 */
function AppleButton() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    void isAvailableAsync().then(setAvailable);
  }, []);
  if (!available) return null;
  return (
    <Labeled label="Apple 用系统提供的按钮，只有 iOS 有">
      <View className="rounded-ui-full bg-white shadow-ui-sm">
        <AppleAuthenticationButton
          buttonType={AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={AppleAuthenticationButtonStyle.WHITE}
          cornerRadius={28}
          style={{ height: 56 + APPLE_INSET * 2, marginVertical: -APPLE_INSET }}
          onPress={() => {}}
        />
      </View>
    </Labeled>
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
      <AppleButton />
    </Section>
  );
}
