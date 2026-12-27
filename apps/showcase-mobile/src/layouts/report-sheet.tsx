import { useState } from "react";
import { View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Divider } from "@/components/ui/divider";
import { Radio } from "@/components/ui/radio";
import { Text } from "@/components/ui/text";

export type Report = {
  /** 被举报的人和那条评论 */
  name: string;
  text: string;
  reason?: string;
  /** 同时屏蔽这个人 */
  block: boolean;
};

const REASONS = ["垃圾广告", "辱骂或骚扰", "色情低俗", "虚假信息", "泄露隐私", "其他"];

/** 设计稿“互动_举报”里的弹层：选一个原因就能提交 */
export function ReportSheet({
  visible,
  value,
  onChange,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  value: Report;
  onChange: (value: Report) => void;
  onClose: () => void;
  /** 提交完由外面收起弹层，再说明结果：弹层开着时会盖住轻提示 */
  onSubmit: () => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const submit = async () => {
    setSubmitting(true);
    await onSubmit();
    setSubmitting(false);
  };
  return (
    <BottomSheet
      visible={visible}
      onClose={() => !submitting && onClose()}
      title="举报这条评论"
      padded={false}
    >
      <View className="gap-3 px-4 pb-4 pt-2">
        <Text className="text-ui-md text-ui-text-secondary">{`${value.name}：${value.text}`}</Text>
        <View accessibilityRole="radiogroup">
          {REASONS.map((reason) => (
            <Radio
              key={reason}
              label={reason}
              selected={reason === value.reason}
              onPress={() => onChange({ ...value, reason })}
            />
          ))}
        </View>
        <Divider />
        <Checkbox
          label="同时屏蔽这个人"
          value={value.block}
          onValueChange={(block) => onChange({ ...value, block })}
        />
        <Button
          size="xl"
          label={submitting ? "正在提交" : "提交举报"}
          status={submitting ? "loading" : "idle"}
          disabled={value.reason === undefined}
          onPress={submit}
        />
      </View>
    </BottomSheet>
  );
}
