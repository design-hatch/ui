import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { DropCover, DropZone } from "@ui/desktop/drop-zone";
import { Field } from "@ui/desktop/field";
import { Row } from "../../row";

const DROP_ZONE_RULES = { accept: ".pdf,.png,.jpg", maxMB: 50 };

export function DropZoneDemo() {
  const [added, setAdded] = useState<string[]>([]);
  const [told, setTold] = useState("");
  const [cover, setCover] = useState("");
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
      <Row label="放进表单项，里面换成自己的内容">
        <Field
          label="封面"
          description="横的图片最合适，单张不超过 5 MB"
          trailing={
            cover && (
              <Button size="sm" variant="ghost" onClick={() => setCover("")}>
                移除
              </Button>
            )
          }
          required
          className="w-90"
        >
          <DropZone
            title="选择封面"
            accept="image/*"
            maxMB={5}
            multiple={false}
            scope="self"
            onSelect={([file]) => file && setCover(file.name)}
          >
            {({ dragging }) => (
              <span className="text-ui-sm wrap-anywhere text-ui-text-primary">
                {dragging ? "松开就换成这一张" : cover || "拖入一张图片，或点按选择"}
              </span>
            )}
          </DropZone>
        </Field>
      </Row>
      <Row label="盖在内容上">
        <div className="relative flex h-60 w-185 items-center justify-center rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
          <span className="text-ui-sm text-ui-text-secondary">
            {told || "从系统里拖文件到窗口上任何地方，这里会盖上一层"}
          </span>
          <DropCover
            {...DROP_ZONE_RULES}
            title="松开，添加到“会议记录”"
            onSelect={(files) => setTold(`添加了 ${files.length} 个文件`)}
            onReject={(_, { title, reason }) => setTold(`${title}，${reason}`)}
          />
        </div>
      </Row>
    </>
  );
}
