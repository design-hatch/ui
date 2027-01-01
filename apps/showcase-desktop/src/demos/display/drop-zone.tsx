import { useState } from "react";
import { DropCover, DropZone } from "@ui/desktop/drop-zone";
import { Row } from "../../row";

const DROP_ZONE_RULES = { accept: ".pdf,.png,.jpg", maxMB: 50 };

export function DropZoneDemo() {
  const [added, setAdded] = useState<string[]>([]);
  const [told, setTold] = useState("");
  const add = (files: File[]) => setAdded(files.map(({ name }) => name));
  return (
    <>
      <Row label="点按、拖入、粘贴">
        <DropZone {...DROP_ZONE_RULES} scope="self" className="w-90" onSelect={add} />
        <DropZone
          title="拖入一张图片，或点按选择"
          accept="image/*"
          multiple={false}
          scope="self"
          className="w-90"
          onSelect={add}
        />
        <span className="max-w-60 text-ui-sm wrap-anywhere text-ui-text-secondary">
          {added.length > 0 ? `收下了：${added.join("、")}` : "还没有选文件"}
        </span>
      </Row>
      <Row label="出错、禁用">
        <DropZone
          {...DROP_ZONE_RULES}
          scope="self"
          className="w-90"
          error="表头和模板不一致，请下载模板重新填写"
          onSelect={add}
        />
        <DropZone
          {...DROP_ZONE_RULES}
          scope="self"
          className="w-90"
          disabled
          disabledReason="当前没有上传权限"
          onSelect={add}
        />
        <fieldset disabled className="w-90">
          <DropZone {...DROP_ZONE_RULES} scope="self" onSelect={add} />
        </fieldset>
      </Row>
      <Row label="盖在内容上">
        <div className="relative flex h-60 w-185 items-center justify-center rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
          <span className="text-ui-sm text-ui-text-secondary">
            {told || "从系统里拖文件到窗口上任何地方，这里会盖上一层"}
          </span>
          <DropCover
            {...DROP_ZONE_RULES}
            folder="会议记录"
            onSelect={(files) => setTold(`添加了 ${files.length} 个文件`)}
            onReject={(_, { title, reason }) => setTold(`${title}，${reason}`)}
          />
        </div>
      </Row>
    </>
  );
}
