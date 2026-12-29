import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/ui/code-editor";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { Row } from "../../row";

const CONFIG = `{
  "name": "report",
  "enabled": true,
  "retry": 3,
  "note": null,
  "columns": ["名称", "数量"]
}`;
const WRONG = `{
  "name": "report",
  "enabled": yes,
  "retry": 3
}`;
const LONG = JSON.stringify(
  Array.from({ length: 40 }, (_, index) => ({ id: index + 1, name: `第 ${index + 1} 行` })),
  null,
  2,
);
const SCRIPT = `# 每天早上跑一次
pnpm install
pnpm build`;
const FROM_SERVER = [{ line: 4, message: "第 4 行：retry 最多是 5" }];

/** 纯文字，不着色 */
const PLAIN: never[] = [];

export function CodeEditorDemo() {
  const [config, setConfig] = useState(CONFIG);
  const [wrong, setWrong] = useState(WRONG);
  const [script, setScript] = useState(SCRIPT);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Row label="JSON">
        <CodeEditor
          fileName="config.json"
          value={config}
          onValueChange={setConfig}
          className="w-120 max-w-full"
        />
        <div className="flex w-full flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={() => setConfig(LONG)}>
            从外面换成长的
          </Button>
          <Button variant="outline" size="sm" onClick={() => setConfig('{"a":1,"b":[1,2,3]}')}>
            从外面换成一行
          </Button>
        </div>
      </Row>
      <Row label="有错误">
        <CodeEditor
          fileName="config.json"
          value={wrong}
          onValueChange={setWrong}
          className="w-120 max-w-full"
        />
        <CodeEditor
          fileName="接口返回的错误.json"
          value={config}
          onValueChange={setConfig}
          errors={FROM_SERVER}
          maxHeight={160}
          className="w-120 max-w-full"
        />
      </Row>
      <Row label="只读">
        <CodeEditor fileName="response.json" readOnly value={CONFIG} className="w-120 max-w-full" />
      </Row>
      <Row label="禁用">
        <CodeEditor fileName="config.json" disabled value={CONFIG} className="w-120 max-w-full" />
      </Row>
      <Row label="别的语言">
        <CodeEditor
          fileName="build.sh"
          language={PLAIN}
          value={script}
          onValueChange={setScript}
          className="w-120 max-w-full"
        />
      </Row>
      <Row label="表单项里">
        <FormItem
          label="请求头"
          description="写成 JSON"
          error={config === "" ? "请输入请求头" : undefined}
          className="w-120 max-w-full"
        >
          <CodeEditor
            fileName="headers.json"
            value={config}
            onValueChange={setConfig}
            maxHeight={200}
          />
        </FormItem>
      </Row>
      <Row label="对话框里">
        <Button variant="outline" onClick={() => setOpen(true)}>
          改配置
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title="改配置"
          size="lg"
          footer={<Button onClick={() => setOpen(false)}>保存</Button>}
        >
          <CodeEditor fileName="config.json" value={config} onValueChange={setConfig} />
        </Dialog>
      </Row>
    </>
  );
}
