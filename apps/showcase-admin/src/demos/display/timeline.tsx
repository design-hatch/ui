import { Timeline } from "@/components/ui/timeline";
import { Row } from "../../row";

export function TimelineDemo() {
  return (
    <>
      <Row label="流转进度">
        <Timeline
          className="w-80"
          items={[
            {
              key: "publish",
              title: "发布到线上",
              person: "张三",
              time: "今天 14:30",
              state: "current",
            },
            {
              key: "pass",
              title: "审核通过",
              person: "李四",
              time: "今天 11:08",
              state: "success",
            },
            { key: "submit", title: "提交审核", person: "张三", time: "昨天 18:42" },
            { key: "create", title: "创建", person: "张三", time: "12-20 09:15" },
          ]}
        />
      </Row>
      <Row label="有失败，字多">
        <Timeline
          className="w-80"
          items={[
            { key: "again", title: "重新提交", time: "今天 14:30", state: "current" },
            {
              key: "reject",
              title: "审核没通过：第 36 行的日期格式不正确，改好以后再提交，其余内容没有问题",
              person: "李四",
              time: "2026-12-23 11:08",
              state: "error",
            },
            { key: "submit", title: "提交审核", person: "张三", time: "2026-12-22 18:42" },
          ]}
        />
      </Row>
    </>
  );
}
