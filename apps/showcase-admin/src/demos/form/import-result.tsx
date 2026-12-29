import { useState } from "react";
import { DropZone } from "@/components/ui/drop-zone";
import { ImportResult } from "@/components/ui/import-result";
import { Row } from "../../row";

const FAILED_ROWS = `data:text/csv;charset=utf-8,${encodeURIComponent(
  "\ufeff行号,名称,原因\n36,季度经营报表,日期格式不正确\n52,,名称没有填\n",
)}`;

/** 部分失败：下载失败的行，改好后重新上传 */
function Live() {
  const [again, setAgain] = useState(false);
  const [fixed, setFixed] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      {fixed ? (
        <ImportResult
          type="success"
          title="已导入 12 行"
          description="加上之前的，一共 1,280 行。"
        />
      ) : (
        <ImportResult
          type="partial"
          title="有 12 行没有导入"
          description="已写入 1,268 行。下载失败的行，改好后重新上传。"
          actions={[
            {
              label: "下载失败的行",
              href: FAILED_ROWS,
              renderLink: (href) => <a href={href} download="失败的行.csv" />,
            },
            { label: "重新上传", onClick: () => setAgain(true) },
          ]}
        />
      )}
      {again && <DropZone accept=".xlsx,.csv" maxMB={20} onSelect={() => setFixed(true)} />}
    </div>
  );
}

export function ImportResultDemo() {
  return (
    <>
      <Row label="部分失败">
        <div className="w-160">
          <Live />
        </div>
      </Row>
      <Row label="全部成功">
        <ImportResult
          type="success"
          title="已导入 1,280 行"
          description="全部写入，没有失败的行。"
          className="w-160"
        />
      </Row>
      <Row label="全部失败">
        <ImportResult
          type="failed"
          title="没有导入任何内容"
          description="表头和模板不一致。下载模板，按模板填好后重新上传。"
          actions={[{ label: "下载模板", href: "#import-result" }]}
          className="w-160"
        />
      </Row>
      <Row label="窄的地方">
        <ImportResult
          type="partial"
          title="有 12 行没有导入"
          description="已写入 1,268 行。下载失败的行，改好后重新上传。"
          actions={[
            { label: "下载失败的行", href: "#import-result" },
            { label: "重新上传", onClick: () => {} },
          ]}
          className="w-80"
        />
      </Row>
    </>
  );
}
