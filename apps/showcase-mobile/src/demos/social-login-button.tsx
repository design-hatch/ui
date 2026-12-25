import { type ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useColor } from "@/components/ui/lib";
import { SocialLoginButton } from "@/components/ui/social-login-button";
import { Text } from "@/components/ui/text";
import { Section } from "../section";

// 占位图形，不是任何平台的标志。真正的标志由项目按官方文件做

function CirclesLogo({ size = 24 }: { size?: number }) {
  const large = useColor("chart-1");
  const small = useColor("chart-2");
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 30 24">
      <Circle cx={10} cy={12} r={10} fill={large} />
      <Circle cx={23} cy={12} r={7} fill={small} />
    </Svg>
  );
}

function TriangleLogo({ size = 24 }: { size?: number }) {
  const color = useColor("chart-7");
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3l10 18h-20z" fill={color} />
    </Svg>
  );
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-ui-xs text-ui-text-secondary">{label}</Text>
      {children}
    </View>
  );
}

export function SocialLoginButtonDemo() {
  const [loading, setLoading] = useState<"a" | "b" | null>(null);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(null), 3000);
    return () => clearTimeout(timer);
  }, [loading]);
  const first = { logo: CirclesLogo, loading: loading === "a", onPress: () => setLoading("a") };
  const second = { logo: TriangleLogo, loading: loading === "b", onPress: () => setLoading("b") };
  return (
    <Section title="第三方登录按钮">
      <Labeled label="带文字，点了加载 3 秒">
        <View className="gap-3">
          <SocialLoginButton {...first} label="用平台甲登录" testID="social-label" />
          <SocialLoginButton {...second} label="用平台乙登录" />
        </View>
      </Labeled>
      <Labeled label="只有标志">
        <View className="flex-row gap-4">
          <SocialLoginButton {...first} type="icon" label="用平台甲登录" testID="social-icon" />
          <SocialLoginButton {...second} type="icon" label="用平台乙登录" />
        </View>
      </Labeled>
      <Labeled label="一直在加载">
        <View className="flex-row items-center gap-4">
          <SocialLoginButton logo={CirclesLogo} label="用平台甲登录" loading className="flex-1" />
          <SocialLoginButton logo={CirclesLogo} label="用平台甲登录" loading type="icon" />
        </View>
      </Labeled>
    </Section>
  );
}
