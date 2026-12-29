import { Copyable, type DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { StatusDot } from "@/components/ui/status-dot";
import { Row } from "../../row";

const ITEMS: readonly DescriptionItem[] = [
  { label: "编号", value: "A-1024", copy: "A-1024" },
  { label: "状态", value: <StatusDot tone="success">启用</StatusDot> },
  { label: "负责人", value: "张三" },
  { label: "部门", value: "产品部" },
  { label: "创建时间", value: "2026-12-01 09:20" },
  { label: "更新时间", value: "2026-12-23 14:30" },
  { label: "来源", value: "手动创建" },
  { label: "截止时间" },
  { label: "可见范围", value: "全体成员" },
];

const LONG: DescriptionItem = {
  label: "说明",
  value: "四个季度的收入、成本和利润，每个季度结束后五个工作日内更新，数据来自财务系统。",
};

export function DescriptionListDemo() {
  return (
    <>
      <Row label="3 列">
        <DescriptionList items={ITEMS} className="w-180" />
      </Row>
      <Row label="2 列">
        <DescriptionList items={ITEMS.slice(0, 4)} columns={2} className="w-100" />
      </Row>
      <Row label="1 列，名称在左">
        <DescriptionList
          items={[...ITEMS.slice(0, 5), LONG, { label: "备注" }]}
          columns={1}
          className="w-80"
        />
      </Row>
      <Row label="单独用复制">
        <span className="text-ui-sm text-ui-text-secondary">
          <Copyable label="编号" text="A-1024">
            编号 A-1024
          </Copyable>
        </span>
      </Row>
    </>
  );
}
