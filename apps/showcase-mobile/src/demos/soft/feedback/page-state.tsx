import { useState } from "react";
import { Button, type ButtonStatus } from "@ui/mobile-soft/button";
import { PageState, type PageStateType } from "@ui/mobile-soft/page-state";
import { Section } from "../../../section";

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
    type: "error",
    title: "内容没有加载出来",
    message: "可能是服务繁忙，请稍后重试。",
    primary: "重试",
  },
  {
    type: "timeout",
    title: "内容没有加载出来",
    message: "可能是网络太慢，换个网络后重试。",
    primary: "重试",
  },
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

/** 点主按钮以后写在按钮上的话，依次点能看到没成功、重试、已完成 */
const RESULTS: Record<Exclude<ButtonStatus, "idle">, string> = {
  loading: "正在处理",
  failed: "没成功，点这里重试",
  done: "已完成",
};

export function PageStateDemo() {
  const [state, setState] = useState(0);
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const current = STATES[state % STATES.length]!;
  const run = () => {
    const next = status === "failed" ? "done" : "failed";
    setStatus("loading");
    setTimeout(() => setStatus((now) => (now === "loading" ? next : now)), 1000);
  };
  return (
    <Section title="整页状态">
      <PageState
        type={current.type}
        title={current.title}
        message={current.message}
        primary={{
          label: status === "idle" ? current.primary : RESULTS[status],
          status,
          onPress: status === "done" ? undefined : run,
        }}
        secondary={current.secondary ? { label: current.secondary, onPress: () => {} } : undefined}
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
