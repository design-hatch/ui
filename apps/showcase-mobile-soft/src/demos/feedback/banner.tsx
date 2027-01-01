import { useState } from "react";
import { View } from "react-native";
import { Banner } from "@ui/mobile-soft/banner";
import { Button } from "@ui/mobile-soft/button";
import type { StatusTone } from "@ui/mobile-soft/status-icon";
import { TextButton } from "@ui/mobile-soft/text-button";
import { Section } from "../../section";

const BANNERS: { tone: StatusTone; title: string; message: string; action: string }[] = [
  {
    tone: "info",
    title: "新版本已可用",
    message: "更新后可以离线查看文件。",
    action: "立即更新",
  },
  { tone: "success", title: "邮箱已验证", message: "现在可以用邮箱登录。", action: "查看" },
  {
    tone: "warning",
    title: "存储空间即将用完",
    message: "还剩 200 MB，新文件可能无法保存。",
    action: "清理空间",
  },
  {
    tone: "error",
    title: "网络连接已断开",
    message: "显示的是上次加载的内容。",
    action: "重试",
  },
];

export function BannerDemo() {
  const [visible, setVisible] = useState(true);
  return (
    <Section title="横幅">
      <View>
        <Button
          variant="elevated"
          label={visible ? "收起第一条" : "显示第一条"}
          onPress={() => setVisible(!visible)}
        />
        <Banner
          className="mt-3"
          title="点右边的叉，下面的内容会补上来"
          visible={visible}
          onClose={() => setVisible(false)}
        />
      </View>
      {BANNERS.map(({ tone, title }) => (
        <Banner key={tone} tone={tone} title={title} onClose={() => {}} />
      ))}
      {BANNERS.map(({ tone, title, message, action }) => (
        <Banner
          key={tone}
          tone={tone}
          title={title}
          message={message}
          actions={<TextButton label={action} tone={tone} weight="semibold" onPress={() => {}} />}
          onClose={() => {}}
        />
      ))}
      <Banner tone="error" title="邮箱或密码不对，请检查后重试" />
    </Section>
  );
}
