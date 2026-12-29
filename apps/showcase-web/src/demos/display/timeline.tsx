import { Timeline } from "@/components/ui/timeline";
import { Link } from "@/components/ui/link";
import { White } from "../../row";

export function TimelineDemo() {
  return (
    <div className="flex flex-col gap-8">
      <div className="max-w-200">
        <Timeline
          items={[
            {
              id: "export",
              date: <time dateTime="2026-12-18">12月18日</time>,
              title: "可以导出为表格了",
              tag: { label: "新功能" },
              description:
                "在文档右上角点“导出”，选择需要的列，几秒钟就能拿到文件。团队版和企业版可用。",
            },
            {
              id: "time-zones",
              date: <time dateTime="2026-11-26">11月26日</time>,
              title: "日程支持多个时区",
              tag: { label: "改进", tone: "success" },
              description: "安排会议时同时显示每个人的当地时间，跨地区开会不用再换算。",
            },
            {
              id: "speed",
              date: <time dateTime="2026-10-30">10月30日</time>,
              title: "打开速度更快",
              tag: { label: "改进", tone: "success" },
              description: "大文件的打开时间缩短约一半，网络不好时先显示文字，图片随后加载。",
            },
          ]}
        />
      </div>
      <White>
        <Timeline
          latest={false}
          items={[
            {
              date: "2025年9月",
              title: "翻到第二页，第一条不是最新的；标题很长时换行，标签跟在后面",
              tag: { label: "修复", tone: "neutral" },
              description: (
                <ul className="list-disc pl-5">
                  <li>手机上打开大图不再闪一下。</li>
                  <li>
                    复制表格时保留列宽，做法见<Link href="#timeline">说明</Link>。
                  </li>
                </ul>
              ),
            },
            { date: "2025年6月", title: "没有标签，也没有说明" },
          ]}
        />
      </White>
    </div>
  );
}
