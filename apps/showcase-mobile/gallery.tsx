import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { InboxIcon, LockIcon } from "@/components/ui/icons";
import { ListGroup, ListItem } from "@/components/ui/list";
import { PageState, type PageStateType } from "@/components/ui/page-state";
import { Text } from "@/components/ui/text";
import { TextField } from "@/components/ui/text-field";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text className="text-ui-xl font-semibold text-ui-text-primary">{title}</Text>
      {children}
    </View>
  );
}

const VARIANTS: [ButtonVariant, string][] = [
  ["primary", "主要"],
  ["secondary", "次要"],
  ["elevated", "白底"],
  ["ghost", "文字"],
  ["danger", "危险"],
  ["danger-solid", "确认危险"],
];

const STATES: {
  type: PageStateType;
  title: string;
  message: string;
  primary: string;
  secondary?: string;
}[] = [
  { type: "empty", title: "还没有内容", message: "新建后会显示在这里。", primary: "新建" },
  { type: "offline", title: "网络已断开", message: "检查网络设置后重试。", primary: "重试" },
  {
    type: "forbidden",
    title: "你没有查看权限",
    message: "可以向管理员申请，通过后会通知你。",
    primary: "申请权限",
    secondary: "返回",
  },
  {
    type: "success",
    title: "提交成功",
    message: "结果会在 1 个工作日内通知你。",
    primary: "完成",
    secondary: "查看详情",
  },
  {
    type: "failed",
    title: "提交失败",
    message: "网络中断，填写的内容已保留。",
    primary: "重新提交",
    secondary: "返回修改",
  },
];

type OpenDialog = "alert" | "confirm" | "danger" | "input" | "stacked" | null;

/** 五个组件的主要状态，和设计稿逐一对照用 */
export function Gallery() {
  const [email, setEmail] = useState("");
  const [open, setOpen] = useState<OpenDialog>(null);
  const [name, setName] = useState("会议记录");
  const [choice, setChoice] = useState("最新");
  const [state, setState] = useState(0);
  const close = () => setOpen(null);
  const current = STATES[state % STATES.length]!;

  return (
    <View className="gap-8 p-4">
      <Section title="按钮">
        {VARIANTS.map(([variant, label]) => (
          <View key={variant} className="flex-row flex-wrap items-center gap-2">
            <Button variant={variant} label={label} onPress={() => {}} />
            <Button variant={variant} label="加载" status="loading" />
            <Button variant={variant} label="禁用" disabled />
            <Button variant={variant} label="小" size="sm" onPress={() => {}} />
          </View>
        ))}
        <Button label="已报名" status="done" />
        <Button label="没成功，点这里重试" status="failed" onPress={() => {}} />
      </Section>

      <Section title="文本框">
        <TextField
          label="邮箱"
          value={email}
          onChangeText={setEmail}
          helper="用于接收通知"
          keyboardType="email-address"
          autoCapitalize="none"
          testID="email"
        />
        <TextField label="邮箱" value="name@example" error="邮箱格式不完整，请检查后重试" />
        <TextField label="邮箱" value="name@example.com" ok helper="可以使用" />
        <TextField
          label="验证码"
          value=""
          requirement="必填"
          action={{ label: "获取验证码", onPress: () => {} }}
        />
        <TextField label="邮箱" value="name@example.com" disabled />
        <TextField label="邮箱" value="name@example.com" readOnly />
      </Section>

      <Section title="列表">
        <ListGroup title="排序方式" footer="只影响这台设备。">
          {["最新", "最早"].map((item) => (
            <ListItem
              key={item}
              title={item}
              selected={choice === item}
              onPress={() => setChoice(item)}
            />
          ))}
        </ListGroup>
        <ListGroup divider="inset-icon">
          <ListItem icon={InboxIcon} title="消息" unread={3} onPress={() => {}} />
          <ListItem
            icon={LockIcon}
            title="隐私"
            description="谁可以看到我的内容"
            value="所有人"
            onPress={() => {}}
          />
          <ListItem icon={LockIcon} title="不可用" value="详情" disabled onPress={() => {}} />
        </ListGroup>
        <ListGroup divider="inset-avatar">
          <ListItem
            avatar="名"
            title="标题文字"
            description="补充说明文字"
            unread
            onPress={() => {}}
          />
          <ListItem
            image={null}
            title="一段很长很长的标题，用来检查放不下时末尾是不是省略号"
            value="详情"
            onPress={() => {}}
          />
        </ListGroup>
      </Section>

      <Section title="对话框">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="单个按钮" onPress={() => setOpen("alert")} />
          <Button variant="elevated" label="两个按钮" onPress={() => setOpen("confirm")} />
          <Button variant="elevated" label="危险操作" onPress={() => setOpen("danger")} />
          <Button variant="elevated" label="带输入" onPress={() => setOpen("input")} />
          <Button variant="elevated" label="上下排" onPress={() => setOpen("stacked")} />
        </View>
      </Section>

      <Section title="整页状态">
        <PageState
          type={current.type}
          title={current.title}
          message={current.message}
          primary={{ label: current.primary, onPress: () => {} }}
          secondary={
            current.secondary ? { label: current.secondary, onPress: () => {} } : undefined
          }
        />
        <Button variant="secondary" label="换一种状态" onPress={() => setState(state + 1)} />
      </Section>

      <Dialog
        visible={open === "alert"}
        title="登录已过期"
        message="请重新登录后继续。"
        primary={{ label: "重新登录", onPress: close }}
      />
      <Dialog
        visible={open === "confirm"}
        title="离开这个页面？"
        message="已填写的内容不会保存。"
        primary={{ label: "离开", onPress: close }}
        secondary={{ label: "继续编辑", onPress: close }}
      />
      <Dialog
        visible={open === "danger"}
        danger
        title="删除 3 个文件？"
        message="删除后可在回收站保留 30 天。"
        primary={{ label: "删除", onPress: close }}
        secondary={{ label: "取消", onPress: close }}
      />
      <Dialog
        visible={open === "input"}
        title="重命名"
        primary={{ label: "保存", onPress: close, disabled: name.trim() === "" }}
        secondary={{ label: "取消", onPress: close }}
      >
        <TextField label="名称" hideLabel sunken value={name} onChangeText={setName} />
      </Dialog>
      <Dialog
        visible={open === "stacked"}
        stacked
        title="允许访问位置？"
        message="用于显示附近的内容，可在设置里关闭。"
        primary={{ label: "允许使用时访问", onPress: close }}
        secondary={{ label: "暂不允许", onPress: close }}
      />
    </View>
  );
}
