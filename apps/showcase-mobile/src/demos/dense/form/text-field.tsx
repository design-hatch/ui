import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { ExpandIcon } from "@ui/mobile-dense/icons";
import { cx, useColor } from "@ui/mobile-dense/lib";
import { Text } from "@ui/mobile-dense/text";
import { type FieldRef, TextField } from "@ui/mobile-dense/text-field";
import { MailIcon } from "../../../sample-icons";
import { Section } from "../../../section";

export function TextFieldDemo() {
  const [title, setTitle] = useState("");
  const [phone, setPhone] = useState("138 0000 0000");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  // 选区号的弹层还没做，点一下换一个
  const [area, setArea] = useState("+86");
  const next = useRef<FieldRef>(null);
  return (
    <>
      <Section title="文本框">
        <TextField
          label="活动名称"
          requirement="必填"
          value={title}
          onChangeText={setTitle}
          placeholder="请输入活动名称"
          helper="最多 20 个字"
          maxLength={20}
          returnKeyType="next"
          // 跳过去时键盘不收起
          submitBehavior="submit"
          onSubmitEditing={() => next.current?.focus()}
          testID="title"
        />
        <TextField
          ref={next}
          label="手机号"
          value={phone}
          onChangeText={setPhone}
          leading={
            <DialCode value={area} onPress={() => setArea(area === "+86" ? "+852" : "+86")} />
          }
          keyboardType="phone-pad"
          testID="phone"
        />
        <TextField
          label="验证码"
          value={code}
          onChangeText={setCode}
          placeholder="6 位数字"
          keyboardType="number-pad"
          action={{
            label: sent ? "59 秒后重发" : "获取验证码",
            onPress: () => setSent(true),
            disabled: sent,
          }}
          testID="code"
        />
        <TextField label="邮箱" value="name@example" error="邮箱格式不完整，请检查后重试" />
        <TextField label="邮箱" value="name@example.com" icon={MailIcon} ok helper="可以使用" />
        <TextField label="邮箱" value="name@example.com" icon={MailIcon} disabled helper="不能改" />
        <TextField label="邮箱" value="name@example.com" readOnly />
      </Section>
      <Section title="用 classNames 改局部的样子">
        <TextField
          label="活动名称"
          value={title}
          onChangeText={setTitle}
          helper="框更高、圆角更大，平时没有描边"
          classNames={{
            box: "min-h-dense-control-xl px-4",
            shape: "rounded-dense-panel",
            background: "border-dense-bg-sunken bg-dense-bg-sunken",
            label: "text-dense-md",
            input: "font-dense-semibold text-dense-lg",
            note: "text-dense-sm",
          }}
        />
      </Section>
    </>
  );
}

/** 手机号左边的区号，点按时打开选择器。区号是业务内容，由应用自己拼，放进文本框的 leading */
function DialCode({ value, onPress }: { value: string; onPress: () => void }) {
  const button = usePressable({ label: `区号 ${value}`, onPress });
  const iconColor = useColor("text-secondary");
  return (
    // 往框的边上补满，右边少补一些，不挡住输入框
    <Pressable {...button.props} hitSlop={{ top: 14, bottom: 14, left: 12, right: 4 }}>
      {({ pressed }) => (
        <View className="flex-row items-center gap-2">
          <View
            className={cx(
              "flex-row items-center gap-1 transition-opacity duration-100",
              pressed ? "opacity-60" : "opacity-100",
            )}
          >
            <Text className="text-dense-md text-dense-text-primary">{value}</Text>
            <ExpandIcon size={16} color={iconColor} />
          </View>
          <View className="h-4 w-px bg-dense-border-default" />
        </View>
      )}
    </Pressable>
  );
}
