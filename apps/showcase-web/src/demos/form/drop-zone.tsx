import { FileUp, ImagePlus } from "lucide-react";
import { useState } from "react";
import { describeRules, DropZone } from "@ui/web/drop-zone";
import { Field } from "@ui/web/field";

const RULES = { accept: ".xlsx,.csv", maxMB: 5 };
const nothing = () => {};

export function DropZoneDemo() {
  const [names, setNames] = useState<string[]>([]);
  const [problem, setProblem] = useState("");
  return (
    <div className="grid grid-cols-1 items-start gap-8 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
      <Field
        label="要导入的表格，可以试着选和拖"
        description={describeRules(RULES, 3)}
        error={problem}
      >
        <DropZone
          {...RULES}
          max={3}
          count={names.length}
          onSelect={(files) => {
            setProblem("");
            setNames((now) => [...now, ...files.map(({ name }) => name)]);
          }}
          onReject={(_, message) => setProblem(message)}
          footer={
            names.length > 0 && (
              <ul className="flex flex-col gap-1 text-ui-md wrap-anywhere text-ui-text-secondary">
                {names.map((name, index) => (
                  <li key={index}>{name}</li>
                ))}
              </ul>
            )
          }
        >
          {({ dragging }) => (
            <>
              <FileUp aria-hidden size={28} />
              <span>{dragging ? "松开就放进来" : "选择表格"}</span>
            </>
          )}
        </DropZone>
      </Field>
      <Field label="错误" error="“名单.pdf”格式不支持，请换成 XLSX 或 CSV">
        <DropZone {...RULES} onSelect={nothing}>
          选择表格
        </DropZone>
      </Field>
      <Field label="禁用" description={describeRules(RULES)} disabled>
        <DropZone {...RULES} onSelect={nothing}>
          选择表格
        </DropZone>
      </Field>
      <DropZone
        label="选择封面"
        accept="image/*"
        max={1}
        onSelect={nothing}
        classNames={{ box: "aspect-video min-h-0" }}
      >
        <ImagePlus aria-hidden size={28} />
        不放在表单项里，换了比例
      </DropZone>
      <DropZone label="选择名单" {...RULES} description={describeRules(RULES)} onSelect={nothing} />
      <DropZone
        label="选择名单"
        {...RULES}
        title="重新选择"
        error="表头和模板不一致，请下载模板再填"
        onSelect={nothing}
      />
    </div>
  );
}
