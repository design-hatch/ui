import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Text } from "@ui/mobile-soft/text";
import { Timeline, TimelineItem } from "@ui/mobile-soft/timeline";
import { TimelineEntry } from "../../components/timeline-entry";
import { Section } from "../../section";

export function TimelineDemo() {
  return (
    <Section title="时间线">
      {/* 标题、说明、时间三行是应用自己拼的 TimelineEntry，组件库只管圆点和连线 */}
      <Timeline>
        <TimelineEntry
          state="current"
          title="已送达"
          description="放在前台"
          time="12月23日 10:24"
        />
        <TimelineEntry title="派送中" description="预计今天送达" time="12月23日 08:10" />
        <TimelineEntry title="已发出" description="从仓库发出" time="12月22日 19:45" />
      </Timeline>
      <Text className="text-soft-xs text-soft-text-secondary">有异常；说明很长；没有说明</Text>
      <Timeline>
        <TimelineEntry
          state="error"
          title="没送到"
          description="说明写得很长时会换行，这一项跟着长高，左边的连线也跟着变长，和下一项之间照样留出空。"
          time="12月23日 10:24"
        />
        <TimelineEntry title="派送中" time="12月23日 08:10" />
        <TimelineEntry title="已发出" time="12月22日 19:45" />
      </Timeline>
      <Text className="text-soft-xs text-soft-text-secondary">只放一行字；圆点换成别的</Text>
      <Timeline>
        <TimelineItem variant="solid">第三步</TimelineItem>
        <TimelineItem>第二步</TimelineItem>
        <TimelineItem leading={<StatusIcon tone="success" size={16} />}>第一步</TimelineItem>
      </Timeline>
    </Section>
  );
}
