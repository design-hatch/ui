import { Link } from "@/components/ui/link";
import { renderLink } from "../../render-link";
import { Row } from "../../row";

export function LinkDemo() {
  return (
    <>
      <Row label="单独放">
        <Link href="/component/button" renderLink={renderLink}>
          查看详情
        </Link>
        <Link href="https://lucide.dev" external>
          图标库
        </Link>
      </Row>
      <Row label="写在正文里">
        <p className="w-80 text-ui-sm text-ui-text-secondary">
          导出的文件保留 7 天，过期后要重新导出。格式和字段的说明见
          <Link href="/component/table" renderLink={renderLink} inline>
            表格的导出规则
          </Link>
          ，图标取自
          <Link href="https://lucide.dev" inline external>
            Lucide
          </Link>
          。
        </p>
      </Row>
      <Row label="禁用">
        <Link href="/component/button" disabled>
          查看详情
        </Link>
        <Link href="https://lucide.dev" external disabled>
          图标库
        </Link>
      </Row>
    </>
  );
}
