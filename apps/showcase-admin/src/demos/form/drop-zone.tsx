import { DropZone } from "@/components/ui/drop-zone";
import { type UploadFile, UploadFileList } from "@/components/ui/file-upload";
import { Row } from "../../row";
import { useFakeUpload } from "../../samples/fake-upload";

const ignore = () => {};

/** 选好的文件列在下面 */
function Live() {
  const { items, add, remove, retry } = useFakeUpload<UploadFile>([], ({ size }) => ({ size }));
  return (
    <div className="flex w-120 flex-col gap-3">
      <DropZone accept=".xlsx,.csv" maxMB={20} multiple onSelect={add} />
      <UploadFileList value={items} onRemove={remove} onRetry={retry} />
    </div>
  );
}

export function DropZoneDemo() {
  return (
    <>
      <Row label="可以操作">
        <Live />
      </Row>
      <Row label="出错">
        <DropZone
          accept=".xlsx,.csv"
          maxMB={20}
          error="表头和模板不一致，下载模板后重新填写"
          onSelect={ignore}
          className="w-120"
        />
      </Row>
      <Row label="禁用">
        <DropZone accept=".xlsx,.csv" maxMB={20} disabled onSelect={ignore} className="w-120" />
      </Row>
    </>
  );
}
