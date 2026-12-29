import { Breadcrumb } from "@/components/ui/breadcrumb";
import { renderLink } from "../../render-link";
import { Row } from "../../row";

const HERE = "/component/breadcrumb";
const LEVELS = ["首页", "业务", "内容", "全部内容", "内容详情"].map((label) => ({
  label,
  href: HERE,
}));

export function BreadcrumbDemo() {
  return (
    <>
      <Row label="2 级">
        <Breadcrumb items={[{ label: "内容" }, { label: "全部内容" }]} />
      </Row>
      <Row label="3 级">
        <Breadcrumb items={LEVELS.slice(2)} renderLink={renderLink} />
      </Row>
      <Row label="超过 4 级">
        <Breadcrumb items={LEVELS} renderLink={renderLink} />
      </Row>
    </>
  );
}
