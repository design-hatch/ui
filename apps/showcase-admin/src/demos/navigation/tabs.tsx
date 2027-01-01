import { Lock, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { IconButton } from "@ui/admin/icon-button";
import { Tabs } from "@ui/admin/tabs";
import { Row } from "../../row";

const ITEMS = [
  { value: "all", label: "全部", badge: 1284 },
  { value: "mine", label: "我负责的", badge: 36 },
  { value: "review", label: "待审核", badge: 8 },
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
        <Tabs label="组件" items={LINKS} value="tabs" className="w-full" />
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
      <Row label="带底色，右边接着放按钮">
        <Tabs
          variant="pill"
          label="视图"
          items={[{ value: "all", label: "全部", icon: Lock }, ...ITEMS.slice(1, 3)]}
          value={value}
          onValueChange={setValue}
          trailing={<IconButton icon={Plus} label="新建视图" size="sm" />}
        />
      </Row>
      <Row label="下划线，右边放操作">
        <Tabs
          label="成员"
          items={ITEMS.slice(0, 3)}
          value={value}
          onValueChange={setValue}
          trailing={
            <Button variant="ghost" size="sm">
              查看全部
            </Button>
          }
          className="w-full"
        />
      </Row>
      <div className="-mx-6">
        <Tabs variant="bar" label="通到两边" items={ITEMS} value={value} onValueChange={setValue} />
      </div>
    </>
  );
}
