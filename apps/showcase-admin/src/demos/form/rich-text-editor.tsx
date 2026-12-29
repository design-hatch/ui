import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Switch } from "@/components/ui/switch";
import { Row } from "../../row";

const TEXT =
  '<h2>更新说明</h2><p>这次更新包含三项改动，<strong>周五晚上</strong>生效，详情见<a href="https://example.com">完整说明</a>。</p><ul><li><p>报表可以按季度汇总</p></li><li><p>导出时带上筛选条件</p></li></ul><blockquote><p>更新时会有几分钟打不开。</p></blockquote>';

const LONG = `${TEXT}<ol><li><p>先保存手上的内容</p></li><li><p>再刷新页面</p></li></ol><pre><code>pnpm install
pnpm build</code></pre><table><tbody><tr><th><p>项目</p></th><th><p>以前</p></th><th><p>现在</p></th></tr><tr><td><p>汇总</p></td><td><p>按月</p></td><td><p>按月、按季度</p></td></tr></tbody></table>`;

export function RichTextEditorDemo() {
  const [text, setText] = useState(TEXT);
  const [empty, setEmpty] = useState("");
  const [failing, setFailing] = useState(false);
  const [open, setOpen] = useState(false);
  /** 代替真正的上传：等一会儿，给一个只在这一页里能用的地址 */
  const upload = async (file: File) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    if (failing) throw new Error("上传失败");
    return URL.createObjectURL(file);
  };
  return (
    <>
      <Row label="有内容">
        <RichTextEditor
          aria-label="公告内容"
          value={text}
          onValueChange={setText}
          onUploadImage={upload}
          className="w-160 max-w-full"
        />
        <div className="flex w-full flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setText(LONG)}>
            从外面换成长的
          </Button>
          <Button variant="outline" size="sm" onClick={() => setText("")}>
            从外面清空
          </Button>
          <label className="flex items-center gap-2 text-ui-sm text-ui-text-secondary">
            <Switch checked={failing} onCheckedChange={setFailing} />
            让图片上传失败
          </label>
        </div>
      </Row>
      <Row label="只读">
        <RichTextEditor readOnly value={text} className="w-160 max-w-full" />
      </Row>
      <Row label="没内容，窄">
        <RichTextEditor
          aria-label="说明"
          value={empty}
          onValueChange={setEmpty}
          minHeight={160}
          className="w-80"
        />
      </Row>
      <Row label="状态">
        <RichTextEditor
          aria-label="错误"
          error
          value={empty}
          onValueChange={setEmpty}
          minHeight={160}
          className="w-80"
        />
        <RichTextEditor
          aria-label="禁用"
          disabled
          value="<p>不能改的内容</p>"
          onUploadImage={upload}
          minHeight={160}
          className="w-80"
        />
      </Row>
      <Row label="表单项里">
        <FormItem
          label="公告内容"
          required
          description="所有人都能看到"
          error={empty === "" ? "请输入公告内容" : undefined}
          className="w-160 max-w-full"
        >
          <RichTextEditor value={empty} onValueChange={setEmpty} minHeight={160} />
        </FormItem>
      </Row>
      <Row label="对话框里">
        <Button variant="outline" onClick={() => setOpen(true)}>
          写公告
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title="写公告"
          size="lg"
          footer={<Button onClick={() => setOpen(false)}>发布</Button>}
        >
          <RichTextEditor aria-label="公告内容" value={text} onValueChange={setText} />
        </Dialog>
      </Row>
    </>
  );
}
