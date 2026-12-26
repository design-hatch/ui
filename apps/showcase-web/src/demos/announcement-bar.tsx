import { AnnouncementBar } from "@/components/ui/announcement-bar";

export function AnnouncementBarDemo() {
  return (
    <div className="flex flex-col gap-4">
      <AnnouncementBar
        link={{ label: "查看详情", href: "#announcement-bar" }}
        shortText="年末活动进行中，年付立减 20%"
      >
        年末活动进行中，12月31日前按年付费立减 20%
      </AnnouncementBar>
      <AnnouncementBar
        tone="subtle"
        link={{ label: "查看状态", href: "#announcement-bar" }}
        permanent
      >
        今晚 23:00 到 24:00 系统维护，期间不能登录
      </AnnouncementBar>
    </div>
  );
}
