import { AnnouncementBar } from "@ui/web/announcement-bar";
import { Link } from "@ui/web/link";
import { SaleNotice } from "../../layouts/sale-notice";

export function AnnouncementBarDemo() {
  return (
    <div className="flex flex-col gap-4">
      <SaleNotice href="#announcement-bar" />
      <AnnouncementBar
        tone="subtle"
        actions={
          <Link href="#announcement-bar" variant="arrow">
            查看状态
          </Link>
        }
      >
        今晚 23:00 到 24:00 系统维护，期间不能登录
      </AnnouncementBar>
    </div>
  );
}
