import { AtSign, Paperclip } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { IconButton } from "@ui/desktop/icon-button";
import { Tag } from "@ui/desktop/tag";
import { TextArea } from "@ui/desktop/text-area";

const TEXT_AREA_TEXT = "这是一段较长的说明，用来展示多行内容换行后的效果。";
const TEXT_AREA_LONG = Array.from({ length: 8 }, (_, line) => `第 ${line + 1} 行内容`).join("\n");
const TEXT_AREA_CARD = "rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm";

export function TextAreaDemo() {
  const [note, setNote] = useState(TEXT_AREA_TEXT);
  const [locked, setLocked] = useState(false);
  const [sent, setSent] = useState("");
  return (
    <>
      <div
        className={`${TEXT_AREA_CARD} grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] items-start gap-x-6 gap-y-5`}
      >
        <TextArea label="说明" placeholder="补充说明" description="选填" max={200} />
        <TextArea label="说明" defaultValue={TEXT_AREA_TEXT} description="选填" max={200} />
        <TextArea label="说明" defaultValue={TEXT_AREA_TEXT} description="选填" max={30} />
        <TextArea label="说明" defaultValue={TEXT_AREA_TEXT} description="选填" max={20} />
        <TextArea
          label="说明"
          defaultValue={TEXT_AREA_TEXT}
          description="选填"
          max={200}
          disabled
        />
        <TextArea
          label="说明"
          defaultValue={TEXT_AREA_TEXT}
          description="由管理员填写"
          max={200}
          readOnly
        />
        <TextArea
          label="说明"
          placeholder="补充说明"
          error="请写一句说明"
          description="选填"
          required
        />
        <TextArea label="放不下时在框里滚" defaultValue={TEXT_AREA_LONG} description="选填" />
        <TextArea label="写了 rows，按 8 行给" rows={8} defaultValue={TEXT_AREA_LONG} />
      </div>
      <div className="max-w-80">
        <TextArea label="放在窗口底色上" placeholder="补充说明" />
      </div>
      <div className={`${TEXT_AREA_CARD} grid grid-cols-2 items-start gap-6`}>
        <TextArea
          label="框里上下都能放东西"
          placeholder="写一条评论"
          header={
            <span className="flex gap-1">
              <Tag tone="brand">封面图.png</Tag>
              <Tag tone="brand">预算.xlsx</Tag>
            </span>
          }
          footer={
            <span className="flex items-center gap-0.5">
              <IconButton icon={Paperclip} label="附件" size="sm" />
              <IconButton icon={AtSign} label="提到" size="sm" />
              <Button size="sm" className="ml-auto">
                发表
              </Button>
            </span>
          }
        />
        <TextArea
          label="跟着内容变高，到头以后自己滚"
          grow
          defaultValue={`${TEXT_AREA_LONG}\n${TEXT_AREA_LONG}`}
          classNames={{ input: "max-h-60" }}
        />
      </div>
      <form
        className={`${TEXT_AREA_CARD} flex max-w-90 flex-col gap-5`}
        onSubmit={(event) => {
          event.preventDefault();
          setSent([...new FormData(event.currentTarget)].map((pair) => pair.join("=")).join("，"));
        }}
        onReset={() => setSent("")}
      >
        <fieldset disabled={locked} className="flex flex-col gap-5">
          <TextArea label="受控" name="note" value={note} onValueChange={setNote} max={40} />
          <TextArea
            label="不受控，重置后回到默认"
            name="memo"
            defaultValue="默认的内容"
            description="很长的说明自己换行，字数一直留在第一行的右边，不会被挤下去。"
            max={10}
          />
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit">提交</Button>
          <Button type="reset" variant="secondary">
            重置
          </Button>
          <Button variant="ghost" onClick={() => setLocked(!locked)}>
            {locked ? "解除禁用" : "禁用整张表单"}
          </Button>
        </div>
        <output className="text-ui-xs text-ui-text-secondary">{sent}</output>
      </form>
    </>
  );
}
