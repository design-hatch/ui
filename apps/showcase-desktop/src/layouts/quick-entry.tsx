import { AtSign, Image, Paperclip, PenLine, Smile } from "lucide-react";
import { useEffect, useRef } from "react";
import { DropdownMenu, MenuChoices } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { cx, dragArea, focusOuter, layer, layerHover, noDrag } from "@ui/desktop/lib";
import { MessageInput } from "@ui/desktop/message-input";
import { Tag } from "@ui/desktop/tag";
import { floatingWindow } from "./floating-window";

const TOOLS = [
  { icon: Paperclip, label: "文件" },
  { icon: Image, label: "图片" },
  { icon: Smile, label: "表情" },
  { icon: AtSign, label: "提到" },
];

export type QuickEntryProps = {
  /** 没写完的草稿，收起以后由外面留着 */
  text: string;
  onTextChange: (text: string) => void;
  places: readonly { value: string; label: string }[];
  /** 存到哪里，写 places 里的 value */
  place: string;
  onPlaceChange: (place: string) => void;
  /** 存到 place。没成功时抛出错误，字还在；存好了由外面清空草稿、收起窗口 */
  onSave: (text: string) => Promise<void>;
  /** 正在存。收起再打开还看得出来，不会重复存 */
  saving: boolean;
  /** 没存成的原因 */
  error?: string;
  /** 还没做的几样：文件、图片、表情、提到 */
  onMore: () => void;
};

/** 按全局快捷键打开的快速输入，宽 560。一打开光标就在里面，回车保存；按住第一行拖着走 */
export function QuickEntry({
  text,
  onTextChange,
  places,
  place,
  onPlaceChange,
  onSave,
  saving,
  error,
  onMore,
}: QuickEntryProps) {
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const field = input.current;
    field?.focus();
    // 接着上次没写完的写
    field?.setSelectionRange(field.value.length, field.value.length);
  }, []);
  const label = places.find(({ value }) => value === place)?.label ?? place;
  return (
    <main
      className={cx(
        "flex w-140 flex-col gap-3 rounded-ui-2xl bg-ui-bg-raised ground-ui-raised p-4 select-none",
        floatingWindow,
      )}
    >
      <div data-tauri-drag-region="deep" className={cx("flex items-center gap-2", dragArea)}>
        <PenLine size={16} className="shrink-0 text-ui-brand-text" />
        <h1 className="flex-1 text-ui-sm font-ui-semibold text-ui-text-primary">快速输入</h1>
        <span aria-hidden className="text-ui-xs text-ui-text-secondary">
          存到
        </span>
        <DropdownMenu
          align="end"
          trigger={
            <button
              type="button"
              aria-label={`存到：${label}`}
              className={cx(
                "flex max-w-60 cursor-default rounded-ui-sm",
                layer,
                layerHover,
                // 标签自己有底色，这一层要叠在它上面才看得见
                "after:z-1",
                focusOuter,
                noDrag,
              )}
            >
              <Tag tone="brand">{label}</Tag>
            </button>
          }
        >
          <MenuChoices options={places} value={place} onValueChange={onPlaceChange} />
        </DropdownMenu>
      </div>
      <MessageInput
        ref={input}
        aria-label="要记下的内容"
        hint="回车保存"
        sendLabel="保存"
        value={text}
        onValueChange={onTextChange}
        onSend={onSave}
        sending={saving}
        error={error}
        tools={TOOLS.map((tool) => (
          <IconButton key={tool.label} {...tool} size="sm" tooltip="top" onClick={onMore} />
        ))}
      />
    </main>
  );
}
