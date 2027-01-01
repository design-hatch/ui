import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { Button } from "@ui/mobile-soft/button";
import { Divider } from "@ui/mobile-soft/divider";
import { ExpandIcon } from "@ui/mobile-soft/icons";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { Link } from "@ui/mobile-soft/link";
import { Picker, type PickerOption } from "@ui/mobile-soft/picker";
import { SocialLoginButton } from "../components/social-login-button";
import { WechatLogo } from "../components/social-logo";
import { Text } from "@ui/mobile-soft/text";
import { type FieldRef, TextField } from "@ui/mobile-soft/text-field";
import { TextButton } from "@ui/mobile-soft/text-button";
import { MailIcon } from "../sample-icons";
import { AccountFrame, AgreementRow, FailureBanner, LinkPair } from "./account-frame";
import type { Agreement } from "./onboarding";
import { useCountdown } from "./use-countdown";
import { attempt, type Outcome, useAttempt } from "./attempt";

/** 重新发送以后，隔多少秒才能再发 */
const INTERVAL = 60;

/** area 是区号，例如“+86”。phone 照用户填的，可能带空格 */
export type PhoneLoginForm = { area: string; phone: string; code: string };

function checkPhone({ area, phone }: PhoneLoginForm) {
  const digits = phone.replace(/\s/g, "");
  if (digits === "") return "请填写手机号";
  if (area === "+86") return /^1\d{10}$/.test(digits) ? undefined : "手机号是 1 开头的 11 位数字";
  return /^\d{5,15}$/.test(digits) ? undefined : "手机号只能是数字，请检查";
}

/** 设计稿“账号_手机号登录”：没有账号的自动注册，不分登录和注册两页 */
export function PhoneLoginPage({
  areas,
  initialForm,
  initialAgreed = false,
  onBack,
  onSendCode,
  onSubmit,
  onOpenAgreement,
  onNoCode,
  onUsePassword,
  onWechat,
  onEmail,
}: {
  /** 能选的区号，value 是“+86”，label 写上地区 */
  areas: readonly PickerOption[];
  initialForm: PhoneLoginForm;
  /** 打开时已经勾上同意。只在刚刚在别的页面勾过时传，平时默认不勾 */
  initialAgreed?: boolean;
  onBack: () => void;
  onSendCode: (form: PhoneLoginForm) => Outcome;
  /** 成功以后由外面离开这一页 */
  onSubmit: (form: PhoneLoginForm) => Outcome;
  onOpenAgreement: (agreement: Agreement) => void;
  onNoCode: () => void;
  onUsePassword: () => void;
  /** 手机上没装微信就不传，不显示这个按钮 */
  onWechat?: () => void;
  onEmail: () => void;
}) {
  const [form, setForm] = useState(initialForm);
  const [picking, setPicking] = useState(false);
  const [agreed, setAgreed] = useState(initialAgreed);
  const [left, setLeft] = useState(false);
  // 点“获取验证码”只检查手机号，点“登录”全部检查
  const [checked, setChecked] = useState({ phone: false, all: false });
  const [sending, setSending] = useState(false);
  const { busy, failure, clear, fail, submit } = useAttempt();
  const countdown = useCountdown(0);
  const code = useRef<FieldRef>(null);

  const phoneError = checkPhone(form);
  const codeError = form.code === "" ? "请填写验证码" : undefined;
  const change = (patch: Partial<PhoneLoginForm>) => {
    if (busy) return;
    setForm({ ...form, ...patch });
    clear();
  };
  const send = async () => {
    setChecked({ ...checked, phone: true });
    if (phoneError || busy) return;
    clear();
    setSending(true);
    const reason = await attempt(() => onSendCode(form), "没有发送成功，请检查网络后重试");
    setSending(false);
    fail(reason);
    if (reason !== undefined) return;
    countdown.start(INTERVAL);
    code.current?.focus();
  };
  const login = () => {
    setChecked({ phone: true, all: true });
    if (busy || phoneError || codeError || !agreed) return;
    void submit(() => onSubmit(form), "没有登录成功，请检查网络后重试");
  };

  return (
    <AccountFrame
      title="手机号登录"
      onBack={onBack}
      footer={
        <View className="gap-4 px-4 pb-4">
          <Divider label="其他登录方式" />
          <View className="flex-row justify-center gap-6">
            {onWechat && (
              <SocialLoginButton
                type="icon"
                logo={WechatLogo}
                label="微信登录"
                onPress={onWechat}
              />
            )}
            <IconButton variant="elevated" icon={MailIcon} onPress={onEmail} />
          </View>
        </View>
      }
    >
      <View className="px-4 pt-2">
        <FailureBanner failure={failure} />
        <View className="gap-4">
          <TextField
            label="手机号"
            helper="没注册过的手机号会自动创建账号"
            leading={<DialCode value={form.area} onPress={() => setPicking(true)} />}
            value={form.phone}
            onChangeText={(phone) => change({ phone })}
            onBlur={() => setLeft(true)}
            error={checked.phone || (left && form.phone !== "") ? phoneError : undefined}
            ok={left && phoneError === undefined}
            autoComplete="tel"
            keyboardType="phone-pad"
          />
          <TextField
            ref={code}
            label="验证码"
            value={form.code}
            onChangeText={(value) => change({ code: value.replace(/\D/g, "") })}
            error={checked.all ? codeError : undefined}
            trailing={
              // 发送中和倒数时只是一行说明，不是能点的操作
              sending || countdown.left > 0 ? (
                <Text className="text-soft-md text-soft-text-secondary">
                  {sending ? "正在发送" : `${countdown.left} 秒后重发`}
                </Text>
              ) : (
                <TextButton label="获取验证码" onPress={send} />
              )
            }
            autoComplete="one-time-code"
            keyboardType="number-pad"
            maxLength={6}
          />
          <AgreementRow
            agreed={agreed}
            onChange={setAgreed}
            missing={checked.all && !agreed}
            onOpen={onOpenAgreement}
          />
          <View className="gap-1">
            <Button
              size="xl"
              label={busy ? "正在登录" : "登录"}
              status={busy ? "loading" : "idle"}
              onPress={login}
            />
            <LinkPair>
              <Link size="md" label="收不到验证码？" onPress={onNoCode} />
              <Link size="md" label="用密码登录" onPress={onUsePassword} />
            </LinkPair>
          </View>
        </View>
      </View>
      <Picker
        type="list"
        visible={picking}
        title="选择区号"
        options={areas}
        value={form.area}
        onClose={() => setPicking(false)}
        onConfirm={(area) => change({ area })}
      />
    </AccountFrame>
  );
}

/** 手机号左边的区号，点按时打开选择器 */
function DialCode({ value, onPress }: { value: string; onPress: () => void }) {
  const button = usePressable({ onPress });
  const iconColor = useColor("text-secondary");
  return (
    // 往框的边上补满，右边少补一些，不挡住输入框
    <Pressable {...button.props} hitSlop={{ top: 18, bottom: 18, left: 16, right: 6 }}>
      {({ pressed }) => (
        <View className="flex-row items-center gap-1.5">
          <View
            className={cx(
              "flex-row items-center gap-1.5 transition-opacity duration-100",
              pressed ? "opacity-60" : "opacity-100",
            )}
          >
            <Text className="text-soft-lg text-soft-text-primary">{value}</Text>
            <ExpandIcon size={16} color={iconColor} />
          </View>
          <View className="h-5 w-px bg-soft-border-default" />
        </View>
      )}
    </Pressable>
  );
}
