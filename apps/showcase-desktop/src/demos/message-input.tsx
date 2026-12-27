import { AtSign, Image, Paperclip, Smile } from "lucide-react";
import { useRef, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { MessageBubble } from "@/components/ui/message-bubble";
import {
  type MessageAttachment,
  MessageInput,
  type MessageInputProps,
} from "@/components/ui/message-input";
import { sizeText } from "@/components/ui/parts/transfer-text";
import { Row } from "../row";

const INPUT_TOOLS = [
  { icon: Paperclip, label: "文件" },
  { icon: Image, label: "图片" },
  { icon: Smile, label: "表情" },
  { icon: AtSign, label: "提到" },
];

const InputTools = ({ disabled }: { disabled?: boolean }) =>
  INPUT_TOOLS.map((tool) => (
    <IconButton key={tool.label} {...tool} size="sm" tooltip="top" disabled={disabled} />
  ));

const INPUT_PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#cbd8e2" d="M0 0h48v48H0z"/></svg>')}`;
const INPUT_FILES: MessageAttachment[] = [
  { key: "a", name: "封面图.png", image: INPUT_PICTURE },
  { key: "b", name: "项目计划.pdf", size: "2.4 MB" },
];
const INPUT_QUOTE = { name: "李四", text: "会议记录整理好了，你看看有没有遗漏。" };

function InputState({
  text = "",
  disabled,
  ...rest
}: Partial<MessageInputProps> & { text?: string }) {
  const [value, setValue] = useState(text);
  return (
    <MessageInput
      {...rest}
      value={value}
      onValueChange={setValue}
      onSend={() => {}}
      onRemoveAttachment={() => {}}
      disabled={disabled}
      placeholder={disabled ? "对话已结束，不能再发送消息" : undefined}
      tools={<InputTools disabled={disabled} />}
      className="max-w-140"
    />
  );
}

/** 发的文字里带“失败”时发不出去，字和附件还留着 */
function InputTry() {
  const [value, setValue] = useState("");
  const [sent, setSent] = useState<{ key: number; text: string; files: number }[]>([]);
  const [files, setFiles] = useState<MessageAttachment[]>([]);
  const [replying, setReplying] = useState(true);
  const [calls, setCalls] = useState(0);
  const count = useRef(0);
  const nextKey = () => {
    count.current += 1;
    return count.current;
  };
  const add = (added: File[]) =>
    setFiles((last) => [
      ...last,
      ...added.map((file) => ({
        key: String(nextKey()),
        name: file.name,
        size: sizeText(file.size),
        image: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      })),
    ]);
  const send = async (text: string) => {
    setCalls((last) => last + 1);
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (text.includes("失败")) throw new Error("模拟发送失败");
    setSent((last) => [...last, { key: nextKey(), text, files: files.length }]);
    setFiles([]);
    setReplying(false);
  };
  return (
    <div className="flex w-full max-w-140 flex-col gap-3">
      {sent.map(({ key, text, files: added }) => (
        <MessageBubble key={key} from="self" status="刚刚">
          {text || `${added} 个文件`}
        </MessageBubble>
      ))}
      <MessageInput
        aria-label="试着发一条"
        value={value}
        onValueChange={setValue}
        onSend={send}
        onFiles={add}
        fileRules={{ maxMB: 5 }}
        attachments={files}
        onRemoveAttachment={(key) => setFiles((last) => last.filter((file) => file.key !== key))}
        replying={replying ? { ...INPUT_QUOTE, onCancel: () => setReplying(false) } : undefined}
        tools={<InputTools />}
      />
      <span className="text-ui-sm text-ui-text-secondary">
        发送了 {calls} 次；文字里带“失败”就发不出去。可以粘贴、拖入文件，单个不超过 5 MB
      </span>
    </div>
  );
}

export function MessageInputDemo() {
  return (
    <>
      <Row label="未填写">
        <InputState />
      </Row>
      <Row label="已填写">
        <InputState text="下午三点可以吗？" />
      </Row>
      <Row label="很多行">
        <InputState
          text={Array.from({ length: 30 }, (_, line) => `第 ${line + 1} 行`).join("\n")}
        />
      </Row>
      <Row label="带附件">
        <InputState text="资料都在这里了" attachments={INPUT_FILES} />
      </Row>
      <Row label="附件很多">
        <InputState
          attachments={Array.from({ length: 12 }, (_, index) => ({
            key: String(index),
            name: `一个名称特别长特别长特别长的文件 ${index + 1}.xlsx`,
            size: "2.4 MB",
            image: index % 2 ? INPUT_PICTURE : undefined,
          }))}
        />
      </Row>
      <Row label="正在回复">
        <InputState
          text="没有遗漏，直接发给大家吧。"
          replying={{ ...INPUT_QUOTE, onCancel: () => {} }}
        />
      </Row>
      <Row label="禁用">
        <InputState disabled />
      </Row>
      <Row label="整组禁用">
        <fieldset disabled className="flex min-w-0 flex-1">
          <InputState />
        </fieldset>
      </Row>
      <Row label="走一遍">
        <InputTry />
      </Row>
    </>
  );
}
