import { useState } from "react";
import { Tabs } from "@/components/ui/tabs";
import { renderLink } from "../../render-link";
import { Row } from "../../row";

const ITEMS = [
  { value: "all", label: "全部", count: 1284 },
  { value: "mine", label: "我负责的", count: 36 },
  { value: "review", label: "待审核", count: 8 },
  { value: "archived", label: "已归档", disabled: true },
];
const LINKS = [
  { value: "tabs", label: "标签页", href: "/component/tabs" },
  { value: "page-tabs", label: "多页签", href: "/component/page-tabs" },
  { value: "steps", label: "步骤条", href: "/component/steps" },
];
const DEPARTMENTS = [
  "产品部",
  "运营部",
  "市场部",
  "采购部",
  "财务部",
  "行政部",
  "客服部",
  "仓储部",
];

export function TabsDemo() {
  const [value, setValue] = useState("all");
  const [department, setDepartment] = useState("产品部");
  return (
    <>
      <Row label="带内容">
        <Tabs label="内容" items={ITEMS} value={value} onValueChange={setValue} className="w-full">
          <p className="py-4 text-ui-md text-ui-text-secondary">
            现在是“{ITEMS.find((item) => item.value === value)?.label}”的内容。
          </p>
        </Tabs>
      </Row>
      <Row label="是链接">
        <Tabs label="组件" items={LINKS} value="tabs" renderLink={renderLink} className="w-full" />
      </Row>
      <Row label="放不下">
        <Tabs
          label="部门"
          items={DEPARTMENTS.map((label) => ({ value: label, label }))}
          value={department}
          onValueChange={setDepartment}
          className="w-80"
        />
      </Row>
      <div className="-mx-6">
        <Tabs band label="通到两边" items={ITEMS} value={value} onValueChange={setValue} />
      </div>
    </>
  );
}
