import { useRef } from "react";
import { Anchor } from "@ui/admin/anchor";

const SECTIONS = [
  { id: "anchor-basic", label: "基本信息" },
  { id: "anchor-content", label: "内容设置" },
  { id: "anchor-access", label: "谁能看到" },
  { id: "anchor-notify", label: "通知" },
  { id: "anchor-advanced", label: "高级设置" },
];

export function AnchorDemo() {
  const container = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={container}
      className="relative flex h-80 items-start gap-6 overflow-y-auto rounded-ui-md border border-ui-border-default bg-ui-bg-surface ground-ui-surface px-6"
    >
      <div className="flex-1 py-6">
        {SECTIONS.map(({ id, label }) => (
          <section key={id} id={id} className="flex h-56 flex-col gap-2 outline-none">
            <h3 className="text-ui-lg font-ui-semibold text-ui-text-primary">{label}</h3>
            <p className="text-ui-md text-ui-text-secondary">这一节的内容。</p>
          </section>
        ))}
      </div>
      <Anchor items={SECTIONS} container={container} offset={24} className="sticky top-6" />
    </div>
  );
}
