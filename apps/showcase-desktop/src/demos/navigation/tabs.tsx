import { Activity, FileText, Settings, Users } from "lucide-react";
import { useState } from "react";
import { Badge } from "@ui/desktop/badge";
import { Tabs } from "@ui/desktop/tabs";
import { Row } from "../../row";

const TABS_ITEMS = [
  { value: "overview", label: "概览" },
  { value: "files", label: "文件" },
  { value: "people", label: "成员", badge: <Badge tone="neutral" count={12} /> },
  { value: "activity", label: "动态" },
  { value: "settings", label: "设置", disabled: true },
] as const;
const TABS_ICONS = [
  { value: "files", label: "文件", icon: FileText },
  { value: "people", label: "成员", icon: Users, badge: <Badge tone="neutral" count={3} /> },
  { value: "activity", label: "动态", icon: Activity },
  { value: "settings", label: "设置", icon: Settings, disabled: true },
] as const;
type TabsPage = (typeof TABS_ITEMS)[number]["value"];

export function TabsDemo() {
  const [page, setPage] = useState<TabsPage>("overview");
  const [icon, setIcon] = useState<(typeof TABS_ICONS)[number]["value"]>("files");
  const [narrow, setNarrow] = useState<TabsPage>("activity");
  const name = TABS_ITEMS.find(({ value }) => value === page)?.label;
  return (
    <>
      <Row label="带内容">
        <div className="w-140 max-w-full rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
          <Tabs label="项目资料" items={TABS_ITEMS} value={page} onValueChange={setPage}>
            <p className="py-4 text-ui-sm text-ui-text-secondary">这里是“{name}”的内容</p>
          </Tabs>
        </div>
      </Row>
      <Row label="带图标">
        <div className="rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
          <Tabs label="带图标的" items={TABS_ICONS} value={icon} onValueChange={setIcon} />
        </div>
      </Row>
      <Row label="放不下">
        <div className="w-60 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
          <Tabs label="窄的" items={TABS_ITEMS} value={narrow} onValueChange={setNarrow} />
        </div>
      </Row>
      <Row label="整块禁用">
        <fieldset
          disabled
          className="rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm"
        >
          <Tabs label="禁用的" items={TABS_ITEMS} value="files" onValueChange={() => {}} />
        </fieldset>
      </Row>
    </>
  );
}
