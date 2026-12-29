import { Link } from "@/components/ui/link";
import { Row } from "../../row";

export function LinkDemo() {
  return (
    <>
      <Row label="单独放">
        <Link href="/">查看详情</Link>
        <Link href="https://example.com" external>
          使用说明
        </Link>
      </Row>
      <Row label="禁用">
        <Link href="/" disabled>
          查看详情
        </Link>
        <Link href="https://example.com" external disabled>
          使用说明
        </Link>
      </Row>
      <Row label="写在文字里">
        <p className="w-80 text-ui-md text-ui-text-primary">
          保存位置可以在
          <Link href="/" inline>
            偏好设置
          </Link>
          里改。换了位置以后，已经导出的文件不会跟着动，
          <Link href="https://example.com" inline external>
            看看怎么把它们一起搬过去
          </Link>
          。
        </p>
      </Row>
      <Row label="放不下">
        <div className="flex w-40">
          <Link href="https://example.com" external>
            名称很长的一个链接放不下时截断
          </Link>
        </div>
      </Row>
    </>
  );
}
