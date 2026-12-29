import { AtSign, Image, Paperclip, Smile } from "lucide-react";
import { type RefObject, useRef, useState } from "react";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { MessageInput } from "@/components/ui/message-input";
import { Popover } from "@/components/ui/popover";
import { messageText } from "./chat";
import { fileSize, MB } from "./file-size";
import type { Chat } from "./use-chat";

const EMOJI = [..."😀😄😂😊😍🤔😅😭😮😴👍👎👏🙏💪👌🎉❤️🔥✨☕🌧️☀️✅"].reduce<string[]>(
  // ❤️ 这类是两个字符，后一个跟着前一个
  (all, one) => {
    if (one === "\uFE0F") all[all.length - 1] += one;
    else all.push(one);
    return all;
  },
  [],
);

/** 单个文件最大多少 */
const MAX_MB = 100;

/** 底部的消息输入栏。写到一半的、加上的文件、正在回复谁，每个会话各记各的。换会话时换 key */
export function ChatComposer({
  chat,
  input,
}: {
  chat: Chat;
  input: RefObject<HTMLTextAreaElement | null>;
}) {
  const { conversation, me } = chat;
  const [emoji, setEmoji] = useState(false);
  const [problem, setProblem] = useState<string>();
  const picker = useRef<HTMLInputElement>(null);
  if (!conversation) return null;
  const { id, members, messages } = conversation;
  const draft = chat.draftOf(id);
  const quoted = messages.find((one) => one.id === draft.replyTo);
  const others = members?.filter((name) => name !== me) ?? [];

  /** 插到光标那里，之后还能撤销 */
  const insert = (text: string) => {
    input.current?.focus();
    document.execCommand("insertText", false, text);
  };
  const pick = (accept: string) => {
    const { current: field } = picker;
    if (!field) return;
    field.accept = accept;
    field.click();
  };
  /** 点按钮选的不经过 MessageInput，太大的在这里拦 */
  const choose = (files: readonly File[]) => {
    const fits = files.filter(({ size }) => size <= MAX_MB * MB);
    setProblem(fits.length < files.length ? `单个不能超过 ${MAX_MB} MB` : undefined);
    if (fits.length) add(fits);
  };
  const add = (files: readonly File[]) =>
    chat.setDraft(id, {
      files: [
        ...draft.files,
        ...files.map((file) => ({
          key: crypto.randomUUID(),
          name: file.name,
          bytes: file.size,
          file,
          image: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
        })),
      ],
    });

  return (
    <>
      <MessageInput
        ref={input}
        aria-label={`发给${conversation.name}的消息`}
        value={draft.text}
        onValueChange={(text) => {
          setProblem(undefined);
          chat.setDraft(id, { text });
        }}
        error={problem}
        onSend={(text) => {
          setProblem(undefined);
          chat.send(id, text);
        }}
        onFiles={add}
        fileRules={{ maxMB: MAX_MB }}
        dropScope="window"
        attachments={draft.files.map(({ key, name, bytes, image }) => ({
          key,
          name,
          image,
          size: fileSize(bytes),
        }))}
        onRemoveAttachment={(key) =>
          chat.setDraft(id, { files: draft.files.filter((file) => file.key !== key) })
        }
        replying={
          quoted && {
            name: quoted.who,
            text: messageText(quoted),
            onCancel: () => chat.setDraft(id, { replyTo: undefined }),
          }
        }
        tools={
          <>
            <IconButton
              icon={Paperclip}
              label="附件"
              size="sm"
              tooltip="top"
              onClick={() => pick("")}
            />
            <IconButton
              icon={Image}
              label="图片"
              size="sm"
              tooltip="top"
              onClick={() => pick("image/*")}
            />
            <Popover
              aria-label="表情"
              side="top"
              open={emoji}
              onOpenChange={setEmoji}
              finalFocus={input}
              trigger={<IconButton icon={Smile} label="表情" size="sm" tooltip="top" />}
            >
              <div className="-mx-2 grid grid-cols-8">
                {EMOJI.map((one) => (
                  <button
                    key={one}
                    type="button"
                    onClick={() => {
                      setEmoji(false);
                      insert(one);
                    }}
                    className="flex h-8 cursor-default items-center justify-center rounded-ui-md text-ui-xl outline-none hover:bg-ui-bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ui-border-focus active:bg-ui-bg-pressed"
                  >
                    {one}
                  </button>
                ))}
              </div>
            </Popover>
            {others.length > 0 && (
              <DropdownMenu
                side="top"
                width="sm"
                trigger={<IconButton icon={AtSign} label="提到" size="sm" tooltip="top" />}
              >
                {others.map((name) => (
                  <MenuItem key={name} onSelect={() => insert(`@${name} `)}>
                    {name}
                  </MenuItem>
                ))}
              </DropdownMenu>
            )}
          </>
        }
      />
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        onChange={({ currentTarget }) => {
          choose([...(currentTarget.files ?? [])]);
          currentTarget.value = "";
          input.current?.focus();
        }}
      />
    </>
  );
}
