import { Copyable, DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { StatusDot } from "@ui/admin/status-dot";
import { Row } from "../../row";

/** 前几项，每个示例都用 */
const FIRST = (
  <>
    <DescriptionItem label="编号">
      <Copyable label="编号" text="A-1024">
        A-1024
      </Copyable>
    </DescriptionItem>
    <DescriptionItem label="状态">
      <StatusDot tone="success">启用</StatusDot>
    </DescriptionItem>
    <DescriptionItem label="负责人">张三</DescriptionItem>
    <DescriptionItem label="部门">产品部</DescriptionItem>
  </>
);

export function DescriptionListDemo() {
  return (
    <>
      <Row label="3 列">
        <DescriptionList className="w-180">
          {FIRST}
          <DescriptionItem label="创建时间">2026-12-01 09:20</DescriptionItem>
          <DescriptionItem label="更新时间">2026-12-23 14:30</DescriptionItem>
          <DescriptionItem label="来源">手动创建</DescriptionItem>
          <DescriptionItem label="截止时间" />
          <DescriptionItem label="可见范围">全体成员</DescriptionItem>
        </DescriptionList>
      </Row>
      <Row label="2 列">
        <DescriptionList columns={2} className="w-100">
          {FIRST}
        </DescriptionList>
      </Row>
      <Row label="1 列，名称在左">
        <DescriptionList columns={1} className="w-80">
          {FIRST}
          <DescriptionItem label="创建时间">2026-12-01 09:20</DescriptionItem>
          <DescriptionItem label="说明">
            四个季度的收入、成本和利润，每个季度结束后五个工作日内更新，数据来自财务系统。
          </DescriptionItem>
          <DescriptionItem label="备注" />
        </DescriptionList>
      </Row>
      <Row label="挨着排">
        <DescriptionList columns="auto">{FIRST}</DescriptionList>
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
