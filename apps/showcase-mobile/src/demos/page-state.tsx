import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageState, type PageStateType } from "@/components/ui/page-state";
import { Section } from "../section";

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

export function PageStateDemo() {
  const [state, setState] = useState(0);
  const current = STATES[state % STATES.length]!;
  return (
    <Section title="整页状态">
      <PageState
        type={current.type}
        title={current.title}
        message={current.message}
        primary={{ label: current.primary, onPress: () => {} }}
        secondary={current.secondary ? { label: current.secondary, onPress: () => {} } : undefined}
      />
      <Button variant="secondary" label="换一种状态" onPress={() => setState(state + 1)} />
    </Section>
  );
}
