import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Row } from "../../row";

const HELP = [
  { label: "首页", href: "/layouts" },
  { label: "帮助中心", href: "#breadcrumb" },
  { label: "账号和登录", href: "#breadcrumb" },
  { label: "重设密码" },
];

const DEEP = [
  { label: "首页", href: "/layouts" },
  { label: "帮助中心", href: "#breadcrumb" },
  { label: "使用指南" },
  { label: "团队和成员", href: "#breadcrumb" },
  { label: "账号和登录", href: "#breadcrumb" },
  { label: "重设密码" },
];

export function BreadcrumbDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="完整">
        <Breadcrumb items={HELP} />
      </Row>
      <Row label="收起中间">
        <Breadcrumb items={DEEP} />
      </Row>
      <Row label="返回上一级">
        <Breadcrumb variant="back" items={HELP} />
      </Row>
    </div>
  );
}
