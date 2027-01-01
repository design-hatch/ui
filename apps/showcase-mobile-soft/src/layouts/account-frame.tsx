import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Banner } from "@ui/mobile-soft/banner";
import { Checkbox } from "@ui/mobile-soft/checkbox";
import { useKeyboardOverlap } from "@ui/base-native/keyboard";
import { cx } from "@ui/mobile-soft/lib";
import { Link } from "@ui/mobile-soft/link";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Text } from "@ui/mobile-soft/text";
import { LargeTitle, TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import type { Agreement } from "./onboarding";

// 登录、注册、验证码、找回密码共用的骨架和检查

/** 大标题说明这一页做什么，主按钮跟在表单后面，不贴底：键盘弹起时也看得到 */
export function AccountFrame({
  title,
  onBack,
  footer,
  children,
}: {
  title: string;
  onBack: () => void;
  /** 固定在底部的一条，例如“还没有账号？注册”。键盘弹起时不显示 */
  footer?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  // 大标题滚过 32 就看不见了
  const { scrolled, onScroll } = useScrolled(32);
  const bottom = useRef<ComponentRef<typeof View>>(null);
  const keyboard = useKeyboardOverlap(bottom, true);
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        title={title}
        leading={<TopBarBack onPress={onBack} />}
        titleOnScroll
        scrolled={scrolled}
      />
      <ScrollView
        onScroll={onScroll}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...sides, paddingBottom: 24 }}
      >
        <LargeTitle>{title}</LargeTitle>
        {children}
      </ScrollView>
      <View
        ref={bottom}
        className="justify-end"
        style={{ ...sides, minHeight: keyboard, paddingBottom: insets.bottom }}
      >
        {/* iOS 的键盘是半透明的，留在后面会透出影子，弹起时就不画了 */}
        {keyboard === 0 && footer}
      </View>
    </View>
  );
}

/** 没成功的原因，放在表单最上面。收起时不占地方 */
export function FailureBanner({ failure }: { failure: string | undefined }) {
  // 收起时沿用最后一次的文字，不然字先没了，只剩一条空的红底
  const [last, setLast] = useState(failure);
  if (failure !== undefined && failure !== last) setLast(failure);
  return (
    <Banner visible={failure !== undefined} tone="error" title={last ?? ""} className="mb-4" />
  );
}

/** 主按钮下面左右各一个链接 */
export function LinkPair({ children }: { children: ReactNode }) {
  return <View className="min-h-11 flex-row items-center justify-between">{children}</View>;
}

/** 底部的一句话加链接，例如“已有账号？登录” */
export function SwitchLine({
  question,
  label,
  onPress,
}: {
  question: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <View className="min-h-11 flex-row items-center justify-center gap-1">
      <Text className="text-soft-md text-soft-text-secondary">{question}</Text>
      <Link size="md" label={label} onPress={onPress} />
    </View>
  );
}

/** 同意协议：默认不勾选。没勾选就提交时，在这一行下面提示 */
export function AgreementRow({
  agreed,
  onChange,
  missing,
  centered = false,
  onOpen,
}: {
  agreed: boolean;
  onChange: (agreed: boolean) => void;
  /** 没勾选就提交过了 */
  missing: boolean;
  centered?: boolean;
  onOpen: (agreement: Agreement) => void;
}) {
  const align = centered && "justify-center";
  return (
    <View>
      <View className={cx("flex-row flex-wrap items-center", align)}>
        <Checkbox
          size="md"
          label="我已阅读并同意"
          value={agreed}
          onValueChange={onChange}
          error={missing}
        />
        <Link size="md" label="用户协议" onPress={() => onOpen("terms")} />
        <Text className="text-soft-md text-soft-text-primary">和</Text>
        <Link size="md" label="隐私政策" onPress={() => onOpen("privacy")} />
      </View>
      {missing && (
        <View accessibilityLiveRegion="polite" className={cx("flex-row items-center gap-1", align)}>
          <StatusIcon tone="error" size={16} />
          <Text className="text-soft-sm text-soft-error-text">请先看过这两份文件，再勾选同意</Text>
        </View>
      )}
    </View>
  );
}

export function checkEmail(email: string) {
  if (email.trim() === "") return "请填写邮箱";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ? undefined
    : "邮箱格式不完整，例如 name@example.com";
}

export const PASSWORD_RULE = "至少 8 位，同时有字母和数字";

export function checkPassword(password: string) {
  if (password === "") return "请填写密码";
  const strong = password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
  return strong ? undefined : PASSWORD_RULE;
}
