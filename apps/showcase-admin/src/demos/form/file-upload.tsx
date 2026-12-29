import { FileUpload, type UploadFile, UploadFileList } from "@/components/ui/file-upload";
import { FormItem } from "@/components/ui/form-item";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";
import { useFakeUpload } from "../../samples/fake-upload";

const MB = 1024 * 1024;
const STATES: readonly UploadFile[] = [
  { key: "waiting", name: "第三季度明细.xlsx", size: 2.4 * MB, state: "waiting" },
  {
    key: "uploading",
    name: "第二季度明细.xlsx",
    size: 2.4 * MB,
    state: "uploading",
    progress: 58,
  },
  { key: "done", name: "合同扫描件.pdf", size: 860 * 1024, state: "done" },
  {
    key: "error",
    name: "活动录像.mp4",
    size: 64 * MB,
    state: "error",
    error: "文件超过 20 MB，压缩后再试",
  },
  {
    key: "long",
    name: "2026 年第四季度各部门预算执行情况和下一年度预算安排的说明（征求意见稿）.docx",
    size: 1.2 * MB,
    state: "done",
  },
  { key: "zip", name: "素材.zip", state: "done" },
  {
    key: "detail",
    name: "成员名单.xlsx",
    size: 2.4 * MB,
    detail: "1,280 行",
    state: "done",
  },
];
const ONE: readonly UploadFile[] = [
  { key: "one", name: "合同扫描件.pdf", size: 860 * 1024, state: "done" },
];
const ignore = () => {};

function Live() {
  const { items, add, remove, retry } = useFakeUpload<UploadFile>(ONE, ({ size }) => ({ size }));
  return (
    <FileUpload
      value={items}
      maxMB={20}
      max={5}
      onSelect={add}
      onRemove={remove}
      onRetry={retry}
      onDownload={() => toast.success("已开始下载")}
      className="w-120"
    />
  );
}

export function FileUploadDemo() {
  return (
    <>
      <Row label="可以操作">
        <Live />
      </Row>
      <Row label="各种状态">
        <FileUpload
          value={STATES}
          accept=".xlsx,.pdf,.docx,.zip,.mp4"
          onSelect={ignore}
          onRemove={ignore}
          onRetry={ignore}
          onDownload={ignore}
          className="w-120"
        />
      </Row>
      <Row label="只能下载，排成两列">
        <UploadFileList
          label="附件"
          columns={2}
          value={STATES.filter(({ state }) => state === "done")}
          onDownload={() => toast.success("已开始下载")}
          className="w-180"
        />
      </Row>
      <Row label="表单里出错">
        <FormItem label="附件" required error="请上传合同扫描件" className="w-120">
          <FileUpload value={[]} accept="application/pdf" maxMB={20} onSelect={ignore} />
        </FormItem>
      </Row>
      <Row label="禁用">
        <FileUpload value={ONE} maxMB={20} disabled onSelect={ignore} className="w-120" />
      </Row>
    </>
  );
}
