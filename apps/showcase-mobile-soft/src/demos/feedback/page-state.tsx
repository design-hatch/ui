import { useState } from "react";
import { Button, type ButtonProps } from "@ui/mobile-soft/button";
import { PageState, type PageStateProps } from "@ui/mobile-soft/page-state";
import {
  CheckIcon,
  ClockAlertIcon,
  CloudAlertIcon,
  InboxIcon,
  LockIcon,
  RefreshIcon,
  WifiOffIcon,
} from "@ui/mobile-soft/icons";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Section } from "../../section";

const done = <StatusIcon tone="success" size={56} />;
const failed = <StatusIcon tone="error" size={56} />;

// 图标和颜色是分开传的：一种状态是什么样，由用的地方自己定
const STATES: (Pick<PageStateProps, "icon" | "tone"> & {
  title: string;
  message: string;
  primary: string;
  secondary?: string;
})[] = [
  { icon: InboxIcon, title: "还没有内容", message: "新建后会显示在这里。", primary: "新建" },
  {
    icon: WifiOffIcon,
    tone: "neutral",
    title: "网络已断开",
    message: "检查网络设置后重试。",
    primary: "重试",
  },
  {
    icon: CloudAlertIcon,
    tone: "neutral",
    title: "内容没有加载出来",
    message: "可能是服务繁忙，请稍后重试。",
    primary: "重试",
  },
  {
    icon: ClockAlertIcon,
    tone: "neutral",
    title: "内容没有加载出来",
    message: "可能是网络太慢，换个网络后重试。",
    primary: "重试",
  },
  {
    icon: LockIcon,
    tone: "neutral",
    title: "你没有查看权限",
    message: "可以向管理员申请，通过后会通知你。",
    primary: "申请权限",
    secondary: "返回",
  },
  {
    icon: done,
    tone: "success",
    title: "提交成功",
    message: "结果会在 1 个工作日内通知你。",
    primary: "完成",
    secondary: "查看详情",
  },
  {
    icon: failed,
    tone: "error",
    title: "提交失败",
    message: "网络中断，填写的内容已保留。",
    primary: "重新提交",
    secondary: "返回修改",
  },
];

type Status = "idle" | "loading" | "failed" | "done";

/** 点主按钮以后按钮换成的样子，依次点能看到没成功、重试、已完成 */
const RESULTS: Record<Exclude<Status, "idle">, ButtonProps> = {
  loading: { label: "正在处理", loading: true },
  failed: { label: "没成功，点这里重试", variant: "danger", icon: RefreshIcon },
  done: { label: "已完成", icon: CheckIcon, disabled: true },
};

export function PageStateDemo() {
  const [state, setState] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const current = STATES[state % STATES.length]!;
  const run = () => {
    const next = status === "failed" ? "done" : "failed";
    setStatus("loading");
    setTimeout(() => setStatus((now) => (now === "loading" ? next : now)), 1000);
  };
  return (
    <Section title="整页状态">
      <PageState
        icon={current.icon}
        tone={current.tone}
        title={current.title}
        message={current.message}
        actions={
          <>
            <Button
              {...(status === "idle" ? { label: current.primary } : RESULTS[status])}
              onPress={run}
            />
            {current.secondary && (
              <Button variant="ghost" label={current.secondary} onPress={() => {}} />
            )}
          </>
        }
      />
      <Button
        variant="secondary"
        label="换一种状态"
        onPress={() => {
          setState(state + 1);
          setStatus("idle");
        }}
      />
    </Section>
  );
}
