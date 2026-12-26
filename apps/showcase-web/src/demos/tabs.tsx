import { CalendarDays, ChartColumn, FileText, ListChecks } from "lucide-react";
import { useState } from "react";
import { Tabs } from "@/components/ui/tabs";

const text = (words: string) => <p className="text-ui-lg leading-ui-relaxed">{words}</p>;

const RESULTS = [
  { value: "all", label: "全部", count: 24 },
  { value: "help", label: "帮助", count: 12 },
  { value: "docs", label: "文档", count: 7 },
  { value: "blog", label: "文章", count: 5 },
];

const MANY = ["一起编辑", "项目进度", "日程安排", "数据报表", "权限管理", "接口和集成", "安全"];

export function TabsDemo() {
  const [kind, setKind] = useState("all");
  return (
    <div className="flex flex-col gap-12">
      <Tabs
        label="产品介绍"
        items={[
          { value: "features", label: "功能", content: text("文档、进度和日程放在一起。") },
          { value: "integrations", label: "集成", content: text("能接上现在用的工具。") },
          { value: "security", label: "安全", content: text("传输和存储都加密。") },
          { value: "questions", label: "常见问题", content: text("先看看别人问过什么。") },
          { value: "beta", label: "内测", disabled: true, content: text("还没有开放。") },
        ]}
      />
      <Tabs
        label="搜索范围"
        value={kind}
        onValueChange={setKind}
        items={RESULTS.map(({ value, label, count }) => ({
          value,
          label,
          count,
          content: text(`${label}：找到 ${count} 条。`),
        }))}
      />
      <Tabs
        label="功能画面"
        variant="pill"
        items={[
          { value: "docs", label: "文档", icon: <FileText />, content: text("几个人一起写。") },
          { value: "tasks", label: "进度", icon: <ListChecks />, content: text("谁在做什么。") },
          { value: "dates", label: "日程", icon: <CalendarDays />, content: text("约一个时间。") },
          { value: "charts", label: "报表", icon: <ChartColumn />, content: text("一周的变化。") },
        ]}
      />
      <Tabs
        label="很多个标签"
        items={MANY.map((label) => ({ value: label, label, content: text(`${label}的说明。`) }))}
        defaultValue="数据报表"
      />
      <Tabs
        label="跳到对应的功能"
        variant="pill"
        centered
        links={[
          { label: "一起编辑", href: "#tabs", current: true },
          { label: "分页", href: "#pagination" },
          { label: "上下篇", href: "#prev-next" },
        ]}
      />
    </div>
  );
}
