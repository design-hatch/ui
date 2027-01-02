import { Bot } from "lucide-react";
import { ActivityItem, ActivityList } from "../../components/activity-item";

export function ActivityItemDemo() {
  return (
    <ActivityList className="w-93">
      <ActivityItem
        name="李四"
        action="发表了评论"
        time="14:32"
        comment="数据已经核对过，可以发布。"
      />
      <ActivityItem
        name="张三"
        action="修改了 3 个字段"
        time="14:30"
        changes={[
          { field: "状态", from: "停用", to: "启用" },
          { field: "负责人", from: "李四", to: "张三" },
          { field: "截止时间", to: "2026-12-31" },
        ]}
      />
      <ActivityItem name="系统" icon={Bot} action="自动归档了这条内容" time="11:08" />
      <ActivityItem name="张三" action="创建了这条内容" time="12-01" />
    </ActivityList>
  );
}
