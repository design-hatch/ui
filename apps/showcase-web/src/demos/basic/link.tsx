import { Link } from "@/components/ui/link";
import { Row } from "../../row";

export function LinkDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="写在文字里">
        <p className="text-ui-lg">
          注册即表示同意<Link href="#link">《服务条款》</Link>和
          <Link href="#link">《隐私政策》</Link>。
        </p>
      </Row>
      <Row label="单独一行">
        <Link variant="arrow" href="/layouts">
          看样板页面
        </Link>
        <Link variant="arrow" href="https://example.com" external>
          开发文档
        </Link>
      </Row>
      <Row label="次要">
        <Link variant="muted" href="#link">
          隐私政策
        </Link>
      </Row>
    </div>
  );
}
