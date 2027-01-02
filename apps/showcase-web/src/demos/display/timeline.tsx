import { LoaderCircle } from "lucide-react";
import { Link } from "@ui/web/link";
import { StatusIcon } from "@ui/web/status-icon";
import { Timeline, TimelineItem } from "@ui/web/timeline";
import { UpdateItem } from "../../layouts/blocks/update-item";
import { White } from "../../row";
import { RECENT } from "../../samples/content/changelog";

export function TimelineDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Timeline className="max-w-200">
        {RECENT.map((item, index) => (
          <UpdateItem key={item.id} {...item} newest={index === 0} />
        ))}
      </Timeline>
      <White>
        <Timeline>
          <UpdateItem
            date="2025年9月"
            title="翻到第二页，第一条不是最新的；标题很长时换行，标签跟在后面"
            tag={{ label: "修复", tone: "neutral" }}
            description={
              <ul className="list-disc pl-5">
                <li>手机上打开大图不再闪一下。</li>
                <li>
                  复制表格时保留列宽，做法见<Link href="#timeline">说明</Link>。
                </li>
              </ul>
            }
          />
          <UpdateItem date="2025年6月" title="没有标签，也没有说明" />
        </Timeline>
      </White>
      {/* 不写左边一列，圆点换成图标 */}
      <White>
        <Timeline>
          <TimelineItem leading={<StatusIcon tone="success" size={16} />}>付款成功</TimelineItem>
          <TimelineItem variant="solid">正在开票，一般 10 分钟内发到邮箱</TimelineItem>
          <TimelineItem leading={<LoaderCircle size={16} className="text-ui-text-tertiary" />}>
            等待下载
          </TimelineItem>
        </Timeline>
      </White>
    </div>
  );
}
