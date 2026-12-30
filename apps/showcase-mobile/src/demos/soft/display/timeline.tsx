import { Text } from "@ui/mobile-soft/text";
import { Timeline, TimelineItem } from "@ui/mobile-soft/timeline";
import { Section } from "../../../section";

export function TimelineDemo() {
  return (
    <Section title="时间线">
      <Timeline>
        <TimelineItem state="current" title="已送达" description="放在前台" time="12月23日 10:24" />
        <TimelineItem title="派送中" description="预计今天送达" time="12月23日 08:10" />
        <TimelineItem title="已发出" description="从仓库发出" time="12月22日 19:45" />
      </Timeline>
      <Text className="text-soft-xs text-soft-text-secondary">有异常；说明很长；没有说明</Text>
      <Timeline>
        <TimelineItem
          state="error"
          title="没送到"
          description="说明写得很长时会换行，这一项跟着长高，左边的连线也跟着变长，和下一项之间照样留出空。"
          time="12月23日 10:24"
        />
        <TimelineItem title="派送中" time="12月23日 08:10" />
        <TimelineItem title="已发出" time="12月22日 19:45" />
      </Timeline>
    </Section>
  );
}
