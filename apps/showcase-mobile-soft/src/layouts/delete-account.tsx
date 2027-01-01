import { useState } from "react";
import { View } from "react-native";
import { Checkbox } from "@ui/mobile-soft/checkbox";
import type { IconComponent } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Text } from "@ui/mobile-soft/text";
import { ActionBar } from "../components/action-bars";
import { ConfirmDialog } from "./confirm-dialog";
import { SettingsFrame } from "./settings-frame";
import type { Outcome } from "./attempt";
import { VerifyCodePage, type VerifyCodePageProps } from "./verify-code";

/** 设计稿“设置_注销说明”：先说清楚哪些会删、哪些会留，勾选以后才能继续 */
export function DeleteAccountPage({
  effects,
  note,
  onBack,
  onContinue,
}: {
  /** 每一类内容怎么处理，按应用实际有的写 */
  effects: readonly { icon: IconComponent; title: string; description: string }[];
  /** 多久处理完，最长 15 个工作日；依法要留的怎么办 */
  note: string;
  onBack: () => void;
  /** 去验证身份 */
  onContinue: () => void;
}) {
  const [agreed, setAgreed] = useState(false);
  const [checked, setChecked] = useState(false);
  const missing = checked && !agreed;
  return (
    <SettingsFrame
      title="注销账号"
      onBack={onBack}
      footer={
        <ActionBar
          primary={{
            variant: "danger",
            label: "继续注销",
            onPress: () => {
              setChecked(true);
              if (agreed) onContinue();
            },
          }}
        />
      }
    >
      <View className="gap-4">
        <Text accessibilityRole="header" className="text-soft-2xl font-bold text-soft-text-primary">
          注销后会这样处理
        </Text>
        <ListGroup footer={note} divider={50}>
          {effects.map((effect) => (
            <ListItem key={effect.title} {...effect} />
          ))}
        </ListGroup>
        <View>
          <Checkbox
            label="我知道注销后不能恢复"
            value={agreed}
            onValueChange={setAgreed}
            error={missing}
          />
          {missing && (
            <View accessibilityLiveRegion="polite" className="flex-row items-center gap-1">
              <StatusIcon tone="error" size={16} />
              <Text className="text-soft-sm text-soft-error-text">请先勾选，再继续注销</Text>
            </View>
          )}
        </View>
      </View>
    </SettingsFrame>
  );
}

/** 设计稿“设置_注销 · 验证并确认”：验证码页照用，通过以后再确认最后一次 */
export function DeleteAccountVerifyPage({
  startConfirming = false,
  onBack,
  onSubmit,
  onDelete,
  ...verify
}: Omit<VerifyCodePageProps, "change"> & {
  /** 打开时已经通过验证，正在问要不要注销。和填满的 initialCode 一起用 */
  startConfirming?: boolean;
  /** 点返回，或者在最后一步点了取消 */
  onBack: () => void;
  /** 成功以后由外面退出登录 */
  onDelete: () => Outcome;
}) {
  const [confirming, setConfirming] = useState(startConfirming);
  return (
    <>
      <VerifyCodePage
        {...verify}
        onBack={onBack}
        onSubmit={async (code) => {
          const reason = await onSubmit(code);
          if (reason === undefined) setConfirming(true);
          return reason;
        }}
      />
      <ConfirmDialog
        visible={confirming}
        title="注销账号？"
        message="提交后马上退出登录，删除后不能恢复。"
        action="注销"
        onCancel={() => {
          setConfirming(false);
          onBack();
        }}
        onConfirm={onDelete}
      />
    </>
  );
}
