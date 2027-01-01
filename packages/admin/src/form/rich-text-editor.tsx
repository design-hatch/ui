"use client";

import { TextSelection } from "@tiptap/pm/state";
import { type Editor, EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { editorFrame, EditorLine, EditorNotice } from "../parts/editor-frame.tsx";
import { type FieldNames, FieldProxy } from "../parts/field-proxy.tsx";
import { useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { cx, mergeClasses } from "../common/lib.ts";
import {
  cleanPasted,
  imageSources,
  isBlank,
  leavesByTab,
  readRichText,
  richTextEditing,
  richTextFormats,
  richTextLook,
} from "../parts/rich-text-format.ts";
import {
  ImagePlaceholders,
  type PendingImage,
  imagesIn,
  usePendingImages,
} from "../parts/rich-text-images.ts";
import { useSlashMenu } from "../parts/rich-text-slash.tsx";
import { RichTextToolbar } from "../parts/rich-text-toolbar.tsx";

export type RichTextEditorProps = {
  /**
   * HTML 字符串，没有内容时是空字符串。只有标签，不带类名和样式；不支持的标签读进来时去掉，只留文字。
   * 存到服务器前，服务器还要自己再过滤一遍
   */
  value: string;
  /** 只读时不用传 */
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /**
   * 上传一张图片，返回它的地址；没传成时抛出错误，编辑区下面会写出来，可以重试。
   * 不传就没有图片按钮，粘贴进来的图片也不要
   */
  onInsertImage?: (file: File) => Promise<string>;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  /** 只看：没有外框和工具栏，用来显示存好的内容 */
  readOnly?: boolean;
  /** 整个框多高，包括工具栏。内容多了跟着长高，到 maxHeight 以后在里面滚动 */
  minHeight?: number;
  maxHeight?: number;
  /** 没有放在表单项里时，读屏念的名称 */
  "aria-label"?: string;
  name?: string;
  /** 只用来排布 */
  className?: string;
};

/** 拼音选完字以后，编辑器自己还要收一次尾，等它做完，单位毫秒 */
const COMPOSED = 50;

/**
 * 富文本 RichTextEditor：公告、说明这类要排版的内容用，只有常用的格式。
 * 工具栏固定在上面，打 / 也能插入。服务器上只画外框，内容到浏览器里再出现
 */
export function RichTextEditor(props: RichTextEditorProps) {
  // 能写和只读装的东西不一样，切换时重新来过
  return <Body key={props.readOnly ? "read" : "write"} {...props} />;
}

function Body({
  value,
  onValueChange,
  placeholder = "写点什么，或输入 / 插入内容",
  onInsertImage,
  error,
  disabled: own,
  readOnly = false,
  minHeight = 304,
  maxHeight = 480,
  "aria-label": label,
  name,
  className,
}: RichTextEditorProps) {
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  const editable = !disabled && !readOnly;

  const picker = useRef<HTMLInputElement>(null);
  const images = usePendingImages(onInsertImage, editable);
  const pickImage = onInsertImage && (() => picker.current?.click());
  const slash = useSlashMenu(pickImage);
  const [names, setNames] = useState<FieldNames>();

  const hint = useRef(placeholder);
  const [extensions] = useState(() => [
    ...richTextFormats({ placeholder: () => hint.current, editable: !readOnly }),
    ...(readOnly ? [] : [ImagePlaceholders, slash.extension]),
  ]);

  /** 编辑器和外面都知道的内容。两边不一样，就是外面改了 */
  const known = useRef(value);
  /** 编辑器里的内容。和传进来的写法可能不同，所以另外记着：没有真的改过，就不告诉外面 */
  const written = useRef<string>(undefined);
  /** 在这里剪切、复制过的图片 */
  const copied = useRef<ReadonlySet<string>>(new Set());
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const holder = useRef<Editor>(null);
  const canInsert = useRef(false);
  /** 粘贴、拖进来和选好的图片都从这里走，没有能用的图片时是 false */
  const addImages = useRef((_files: FileList | undefined | null, _pos?: number): boolean => false);
  const attributes = Object.entries({
    // 只读时不是输入框，标题、列表按原样念
    role: readOnly ? (label || names?.["aria-labelledby"] ? "group" : "none") : "textbox",
    "aria-multiline": !readOnly && "true",
    "aria-label": names?.["aria-labelledby"] ? undefined : (label ?? (readOnly ? "" : "内容")),
    "aria-labelledby": names?.["aria-labelledby"],
    "aria-describedby": names?.["aria-describedby"],
    "aria-invalid": invalid && "true",
    "aria-disabled": disabled && "true",
    "aria-placeholder": !readOnly && placeholder,
    ...(editable && slash.attributes),
  }).filter((entry): entry is [string, string] => !!entry[1]);
  const signature = JSON.stringify(attributes);

  const editor = useEditor({
    extensions,
    content: value,
    editable,
    // 服务器上没有页面可以画，等到浏览器里再建
    immediatelyRender: false,
    onUpdate: ({ editor: now }) => {
      const next = readRichText(now);
      if (next === written.current) return;
      written.current = next;
      known.current = next;
      onValueChange?.(next);
      // 外面没有接受这次改动时，也要画一遍，把内容改回去
      redraw();
    },
    editorProps: useMemo(
      () => ({
        attributes: Object.fromEntries(JSON.parse(signature) as [string, string][]),
        handleDOMEvents: {
          keydown: (view, event) => !!holder.current && leavesByTab(holder.current, view, event),
          // 拼音选字的时候不能动内容，选完再看外面接受了没有
          compositionend: () => void setTimeout(redraw, COMPOSED),
          copy: (view) => void (copied.current = imageSources(view.state.doc)),
          cut: (view) => void (copied.current = imageSources(view.state.doc)),
        },
        transformPastedHTML: (html) => cleanPasted(html, canInsert.current, copied.current),
        handlePaste: (_, event) => {
          const html = event.clipboardData?.getData("text/html");
          // 从表格软件复制时，剪贴板里也有一张图，这时要的是文字。
          // 从文档软件单独复制一张图时，HTML 里只有打不开的本机地址，要的是图
          if (html && !isBlank(cleanPasted(html, canInsert.current, copied.current))) return false;
          return addImages.current(event.clipboardData?.files);
        },
        handleDrop: (view, event, _slice, moved) => {
          // 拖的是正文里已有的图片，浏览器也会把它当成文件带着
          if (moved || view.dragging) return false;
          const files = event.dataTransfer?.files;
          if (!files?.length) return false;
          // 不接住的话，浏览器会离开这一页，去打开那个文件
          event.preventDefault();
          const place = view.posAtCoords({ left: event.clientX, top: event.clientY });
          addImages.current(files, place?.pos);
          return true;
        },
      }),
      [signature],
    ),
  });

  useLayoutEffect(() => {
    if (editor) written.current = readRichText(editor);
  }, [editor]);

  useLayoutEffect(() => {
    hint.current = placeholder;
    holder.current = editor;
    canInsert.current = !!onInsertImage;
    addImages.current = (files, pos) => {
      const found = imagesIn(files);
      if (!editor || !editable || !onInsertImage || found.length === 0) return false;
      images.add(editor, found, pos);
      return true;
    };
  });

  useEffect(() => {
    if (editor && editor.isEditable !== editable) editor.setEditable(editable, false);
  }, [editor, editable]);

  // 外面改了内容就跟上。自己打的字传出去再传回来是一样的，不动，光标也就不会跳
  useLayoutEffect(() => {
    if (!editor || value === known.current || editor.view.composing) return;
    known.current = value;
    const { from, to } = editor.state.selection;
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(value, { emitUpdate: false })
      .command(({ tr }) => {
        // 光标留在原来的位置，那里不能写字时放到最近能写的地方
        const at = (pos: number) => tr.doc.resolve(Math.min(pos, tr.doc.content.size));
        tr.setSelection(TextSelection.between(at(from), at(to)));
        return true;
      })
      .run();
    written.current = readRichText(editor);
  });

  const proxy = (
    <FieldProxy
      value={value}
      name={name}
      disabled={disabled}
      onFocus={() => editor?.commands.focus()}
    >
      {(next) => <Names names={next} onChange={setNames} />}
    </FieldProxy>
  );
  const area = "[&>.tiptap]:flex-[1_0_auto] [&>.tiptap]:outline-none";
  if (readOnly)
    return (
      <div className={mergeClasses("relative min-w-0", className)}>
        {proxy}
        <EditorContent editor={editor} className={cx("text-ui-text-primary", area, richTextLook)} />
      </div>
    );
  return (
    <div
      style={{ minHeight, maxHeight }}
      className={mergeClasses(editorFrame({ error: invalid, disabled }), className)}
    >
      <RichTextToolbar editor={editor} disabled={disabled} onImage={pickImage} />
      <EditorLine />
      {proxy}
      <EditorContent
        editor={editor}
        className={cx(
          "relative flex min-h-0 flex-1 flex-col overflow-y-auto [&>.tiptap]:p-4",
          area,
          richTextLook,
          richTextEditing,
        )}
      />
      {editor && (
        <PendingImages
          pending={images.pending}
          disabled={disabled}
          onRetry={(item) => {
            images.retry(editor, item);
            editor.commands.focus();
          }}
          onDiscard={(item) => {
            images.discard(editor, item);
            editor.commands.focus();
          }}
        />
      )}
      {onInsertImage && (
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => {
            addImages.current(event.target.files);
            // 清掉，同一张图片才能再选一次
            event.target.value = "";
            editor?.commands.focus();
          }}
        />
      )}
      {editable && slash.popup}
    </div>
  );
}

type NamesProps = {
  names: FieldNames;
  onChange: (names: FieldNames) => void;
};

/** 把表单项的标题、说明和错误交给编辑器，由它写到编辑区上 */
function Names({
  names: { "aria-labelledby": labelledBy, "aria-describedby": describedBy },
  onChange,
}: NamesProps) {
  useEffect(() => {
    onChange({ "aria-labelledby": labelledBy, "aria-describedby": describedBy });
  }, [labelledBy, describedBy, onChange]);
  return null;
}

type PendingImagesProps = {
  pending: readonly PendingImage[];
  disabled: boolean;
  onRetry: (item: PendingImage) => void;
  onDiscard: (item: PendingImage) => void;
};

/** 正在传的和没传成的图片，一张一行 */
function PendingImages({ pending, disabled, onRetry, onDiscard }: PendingImagesProps) {
  return (
    <div aria-live="polite" className="relative max-h-1/3 shrink-0 overflow-y-auto">
      {pending.map((item) =>
        item.failed ? (
          <EditorNotice
            key={item.id}
            tone="error"
            actions={
              <>
                <Button variant="ghost" size="sm" disabled={disabled} onClick={() => onRetry(item)}>
                  重试
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() => onDiscard(item)}
                >
                  不要了
                </Button>
              </>
            }
          >
            {item.file.name} 没有上传成功
          </EditorNotice>
        ) : (
          <EditorNotice key={item.id} tone="loading">
            正在上传 {item.file.name}
          </EditorNotice>
        ),
      )}
    </div>
  );
}
