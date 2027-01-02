import type { ReactNode } from "react";
import { Avatar } from "@ui/admin/avatar";
import { StatusIcon } from "@ui/admin/status-icon";
import { Timeline, TimelineItem } from "@ui/admin/timeline";
import { Row } from "../../row";

/** 标题，下面一行是谁、什么时候 */
const Step = ({ title, note, strong }: { title: ReactNode; note: string; strong?: boolean }) => (
  <>
    <p
      className={
        strong
          ? "text-ui-md font-ui-semibold text-ui-text-primary"
          : "text-ui-md text-ui-text-primary"
      }
    >
      {title}
    </p>
    <p className="text-ui-xs text-ui-text-secondary">{note}</p>
  </>
);

const success = <StatusIcon tone="success" size={16} />;
const error = <StatusIcon tone="error" size={16} />;

export function TimelineDemo() {
  return (
    <>
      <Row label="流转进度">
        <Timeline className="w-80">
          <TimelineItem variant="solid">
            <Step strong title="发布到线上" note="张三 · 今天 14:30" />
          </TimelineItem>
          <TimelineItem leading={success}>
            <Step title="审核通过" note="李四 · 今天 11:08" />
          </TimelineItem>
          <TimelineItem>
            <Step title="提交审核" note="张三 · 昨天 18:42" />
          </TimelineItem>
          <TimelineItem>
            <Step title="创建" note="张三 · 12-20 09:15" />
          </TimelineItem>
        </Timeline>
      </Row>
      <Row label="有失败，字多">
        <Timeline className="w-80">
          <TimelineItem variant="solid">
            <Step strong title="重新提交" note="今天 14:30" />
          </TimelineItem>
          <TimelineItem leading={error}>
            <Step
              title="审核没通过：第 36 行的日期格式不正确，改好以后再提交，其余内容没有问题"
              note="李四 · 2026-12-23 11:08"
            />
          </TimelineItem>
          <TimelineItem>
            <Step title="提交审核" note="张三 · 2026-12-22 18:42" />
          </TimelineItem>
        </Timeline>
      </Row>
      <Row label="左边放头像，不画连线">
        <Timeline connected={false} className="w-80">
          {["张三", "李四"].map((name) => (
            <TimelineItem key={name} leading={<Avatar name={name} size="sm" />}>
              <Step title={`${name}看过了`} note="今天 14:30" />
            </TimelineItem>
          ))}
        </Timeline>
      </Row>
    </>
  );
}
