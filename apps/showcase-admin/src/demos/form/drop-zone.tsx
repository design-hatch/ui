import { ImagePlus, Paperclip } from "lucide-react";
import { buttonClass } from "@ui/admin/button";
import { DropZone, DropZoneInput } from "@ui/admin/drop-zone";
import { toast } from "@ui/admin/toast";
import { type UploadFile, UploadFileList } from "../../components/file-upload";
import { Row } from "../../row";
import { useFakeUpload } from "../../samples/fake-upload";

const ignore = () => {};
const picked = (files: File[]) => toast.success(`选了 ${files.length} 个`);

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
      <Row label="换几句话">
        <DropZone
          accept="image/*"
          icon={ImagePlus}
          title="把封面拖到这里"
          draggingTitle="松开就换上"
          description="宽高比 16:9，能看清字就行"
          onSelect={picked}
          className="w-120"
        />
      </Row>
      <Row label="整块自己排">
        <DropZone onSelect={picked} label="添加附件" className="min-h-0 w-120 py-6">
          {({ dragging }) => (
            <p className="text-ui-md text-ui-text-secondary">
              {dragging ? "松开就加上" : "拖到这里，或点一下添加附件"}
            </p>
          )}
        </DropZone>
      </Row>
      <Row label="只用选文件的行为，样子自己写">
        <DropZone
          variant="plain"
          accept="application/pdf"
          onSelect={picked}
          className="flex items-center gap-3"
        >
          {({ dragging, problem }) => (
            <>
              <span
                className={`${buttonClass({ variant: "outline" })} relative has-focus-visible:outline-2 has-focus-visible:outline-ui-border-focus`}
              >
                <Paperclip size={16} />
                <span aria-hidden>添加 PDF</span>
                <DropZoneInput label="添加 PDF" />
              </span>
              <span className="text-ui-sm text-ui-text-secondary">
                {problem ?? (dragging ? "松开就加上" : "拖到这一行上也可以")}
              </span>
            </>
          )}
        </DropZone>
      </Row>
    </>
  );
}
