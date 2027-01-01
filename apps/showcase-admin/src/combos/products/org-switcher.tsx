import { useState } from "react";
import { OrgSwitcher } from "../../components/org-switcher";
import { Row } from "../../row";

const ORGS = [
  { id: "main", name: "组织名称", plan: "专业版" },
  { id: "branch", name: "华东分公司", plan: "标准版" },
];

export function OrgSwitcherDemo() {
  const [org, setOrg] = useState("main");
  return (
    <>
      <Row label="能切换">
        <div className="w-54">
          <OrgSwitcher orgs={ORGS} value={org} onValueChange={setOrg} />
        </div>
        <OrgSwitcher orgs={ORGS} value={org} onValueChange={setOrg} collapsed />
      </Row>
      <Row label="只有一个">
        <div className="w-54">
          <OrgSwitcher orgs={ORGS.slice(0, 1)} value="main" onValueChange={() => {}} />
        </div>
      </Row>
    </>
  );
}
