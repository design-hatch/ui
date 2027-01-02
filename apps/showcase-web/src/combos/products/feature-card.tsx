import { Calendar, ListChecks, Users } from "lucide-react";
import { FeatureCard } from "../../components/feature-card";
import meetingTable from "../../assets/photos/meeting-table.jpg";
import { White } from "../../row";
import { FEATURES } from "../../samples/home";

const grid = "grid gap-6 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3";

export function FeatureCardDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className={grid}>
        <FeatureCard
          icon={<Users />}
          title="一起编辑"
          description="多人同时改一份文档，改了哪里一眼看清。"
          href="#feature-card"
        />
        <FeatureCard
          icon={<ListChecks />}
          title="自动整理待办"
          description="会议结束后，决定和待办自动列出来，谁来做、什么时候完成都写清楚。"
          href="#feature-card"
        />
        <FeatureCard
          icon={<Calendar />}
          title="日程安排"
          description="没有写链接的不能点，悬停时也不变。"
        />
      </div>
      <div className={grid}>
        <FeatureCard
          variant="media"
          image={<img src={meetingTable} alt="窗边的会议桌" />}
          title="会议记录"
          description="开完会就有要点和待办。"
          href="#feature-card"
        />
      </div>
      <White>
        <div className={grid}>
          {FEATURES.slice(0, 3).map((feature) => (
            <FeatureCard key={feature.title} variant="plain" {...feature} />
          ))}
        </div>
      </White>
      <White>
        <div className="flex max-w-100 flex-col gap-5">
          {FEATURES.slice(3, 5).map((feature) => (
            <FeatureCard key={feature.title} variant="row" {...feature} />
          ))}
        </div>
      </White>
    </div>
  );
}
