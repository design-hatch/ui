"use client";

import { useState } from "react";
import { AnnouncementBar } from "@ui/web/announcement-bar";
import { Link } from "@ui/web/link";

/** 首页上面的公告：手机上换成短一点的说法。关掉以后由项目记下来，下次不再显示 */
export function SaleNotice({ href }: { href: string }) {
  const [visible, setVisible] = useState(true);
  return (
    <AnnouncementBar
      visible={visible}
      onClose={() => setVisible(false)}
      actions={
        <Link href={href} variant="arrow">
          查看详情
        </Link>
      }
    >
      <span className="ui-tablet:hidden">年末活动进行中，年付立减 20%</span>
      <span className="max-ui-tablet:hidden">年末活动进行中，12月31日前按年付费立减 20%</span>
    </AnnouncementBar>
  );
}
