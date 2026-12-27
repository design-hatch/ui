import { FileItem, type FileItemProps } from "@/components/ui/file-item";
import { Row } from "../row";
import { FILES_BROKEN, FILES_PICTURES } from "../samples/files-pictures";

const FILE_ITEM_KINDS: [string, FileItemProps][] = [
  ["文件", { name: "会议记录.md", detail: "86 KB" }],
  ["文件夹", { name: "新建文件夹", detail: "12 项", folder: true }],
  ["图片", { name: "封面图.png", detail: "8.6 MB", src: null }],
];

export function FileItemDemo() {
  return (
    <>
      {FILE_ITEM_KINDS.map(([label, file]) => (
        <Row key={label} label={label}>
          <div className="flex flex-wrap gap-4 rounded-ui-xl bg-ui-bg-surface p-4 shadow-ui-sm *:w-36">
            <FileItem {...file} />
            <FileItem {...file} selected />
            <FileItem {...file} cut />
            {file.folder && <FileItem {...file} dropping />}
            <FileItem {...file} disabled />
          </div>
        </Row>
      ))}
      <Row label="按后缀换图标">
        <div className="flex flex-wrap gap-4 rounded-ui-xl bg-ui-bg-surface p-4 shadow-ui-sm *:w-36">
          <FileItem name="预算.xlsx" detail="640 KB" />
          <FileItem name="录音.m4a" detail="24 MB" />
          <FileItem name="演示视频.mp4" detail="32 MB" />
          <FileItem name="素材.zip" detail="48 MB" />
          <FileItem name="配置.json" detail="2 KB" />
          <FileItem name="没有后缀的" detail="1 KB" />
        </div>
      </Row>
      <Row label="特殊情况">
        <div className="flex flex-wrap gap-4 rounded-ui-xl bg-ui-bg-surface p-4 shadow-ui-sm *:w-36">
          <FileItem name="山.png" detail="3.1 MB" src={FILES_PICTURES.noon} />
          <FileItem name="没加载出来.png" detail="3.1 MB" src={FILES_BROKEN} />
          <FileItem name="2026 年第四季度产品发布会记录.docx" detail="1.2 MB" selected />
          <FileItem name="第 1.5 节 关于名称里有点但不是后缀" detail="没有后缀" />
          <FileItem name="没有说明.txt" />
        </div>
      </Row>
    </>
  );
}
