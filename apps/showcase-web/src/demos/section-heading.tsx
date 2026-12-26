import { SectionHeading } from "@/components/ui/section-heading";

export function SectionHeadingDemo() {
  return (
    <div className="flex flex-col gap-12">
      <SectionHeading
        level={3}
        eyebrow="一起编辑"
        title="一份文档，从讨论到完成"
        description="不用在聊天、表格和日历之间来回切换。"
      />
      <SectionHeading
        level={3}
        align="start"
        className="max-w-125"
        title="改动实时同步，不用传文件"
        description="谁在改、改了哪里，光标旁边就能看到。断网时先存在本机，联网后自动合并。"
      />
    </div>
  );
}
