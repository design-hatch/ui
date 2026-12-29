import { type Editor, EditorContent, useEditor, useEditorState } from "@tiptap/react";
import {
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ContextMenu } from "@/components/ui/context-menu";
import { cx } from "@/components/ui/lib";
import { ScrollArea } from "@/components/ui/scroll-bar";
import type { ToolAnchor } from "@/components/ui/toolbar";
import { CommandItems, useCommands } from "./commands";
import { findingOf } from "./document-find";
import { documentFormats, documentLook } from "./document-format";
import type { DocumentContent } from "./document-text";
import { DocumentToolbar } from "./document-toolbar";
import { FindBar, type FindText } from "./find-bar";
import { LinkPopover } from "./link-popover";
import { bodyActions, useInBody } from "./use-in-body";

/** 停止输入多久以后工具条变淡，单位毫秒 */
const IDLE = 3000;
/** 滚过去以后，上面、下面各留多少。下面有悬浮工具条 */
const ABOVE = 24;
const BELOW = 84;
/** 离顶上这么近的标题，就算正在看它那一节 */
const READING = 96;

export type DocumentHandle = {
  /** 滚到第几个标题，光标也过去 */
  goTo: (heading: number) => void;
};

export type DocumentEditorProps = {
  /** 文档的名称，读屏念它 */
  name: string;
  content: DocumentContent;
  onContentChange: (content: DocumentContent) => void;
  /** 正在看的是它。看别的标签时藏起来，光标、撤销和滚到哪里都还在 */
  shown: boolean;
  /** 菜单和快捷键归它：显示着，而且在正在用的那一栏 */
  active: boolean;
  /** 100 是原来的大小 */
  zoom: number;
  /** 分成两栏时：两边留白宽一些，插图矮一些，光标在正文里才有工具条 */
  compact: boolean;
  /** 一打开光标就在里面，新建的用 */
  autoFocus?: boolean;
  /** 一打开就在找什么 */
  defaultFind?: FindText;
  /** 正在看第几个标题那一节 */
  onHeadingChange: (heading: number) => void;
  /** 工具条“更多”里另外的几项 */
  more?: ReactNode;
  /** 还没做的 */
  onMissing: () => void;
  ref?: Ref<DocumentHandle>;
};

/** 一篇能写的正文，连同悬浮工具条和查找栏。放在 relative 的一块里，占满它 */
export function DocumentEditor({ ref, ...props }: DocumentEditorProps) {
  const { name, content, onContentChange } = props;
  /** 编辑器里的和外面都知道的那一份。不一样就是别处改了，例如另一栏也开着它 */
  const known = useRef(content);
  const holder = useRef<Editor>(null);
  const [extensions] = useState(documentFormats);
  const editorProps = useMemo(
    () => ({
      attributes: { role: "textbox", "aria-multiline": "true", "aria-label": name },
      // 光标不会躲到悬浮工具条下面
      scrollMargin: { top: ABOVE, bottom: BELOW, left: 0, right: 0 },
      scrollThreshold: { top: ABOVE, bottom: BELOW, left: 0, right: 0 },
      handlePaste: (_: unknown, { clipboardData }: ClipboardEvent) =>
        // 从网页、表格里复制的也常带着一张图，那时要的是文字
        !clipboardData?.types.includes("text/html") &&
        insertImages(holder.current, clipboardData?.files),
      handleDrop: (_: unknown, event: DragEvent, _slice: unknown, moved: boolean) => {
        if (moved || !event.dataTransfer?.files.length) return false;
        // 不接住的话，浏览器会离开这一页去打开那个文件
        event.preventDefault();
        insertImages(holder.current, event.dataTransfer.files);
        return true;
      },
    }),
    [name],
  );
  const editor = useEditor({
    extensions,
    content,
    editorProps,
    // 没有浏览器时画不了，等到浏览器里再建
    immediatelyRender: false,
    onUpdate: ({ editor: now }) => {
      known.current = now.getJSON();
      onContentChange(known.current);
    },
  });

  // 只换不一样的那一截，光标和撤销才不会乱
  useLayoutEffect(() => {
    holder.current = editor;
    if (!editor || content === known.current) return;
    known.current = content;
    const { state, view, schema } = editor;
    const next = schema.nodeFromJSON(content);
    const start = state.doc.content.findDiffStart(next.content);
    const end = state.doc.content.findDiffEnd(next.content);
    if (start === null || !end) return;
    const overlap = Math.max(0, start - Math.min(end.a, end.b));
    view.dispatch(
      state.tr
        .replace(start, end.a + overlap, next.slice(start, end.b + overlap))
        .setMeta("addToHistory", false)
        .setMeta("preventUpdate", true),
    );
  }, [editor, content]);

  return editor && <Paper {...props} editor={editor} handle={ref} />;
}

function Paper({
  editor,
  handle,
  content,
  shown,
  active,
  zoom,
  compact,
  autoFocus,
  defaultFind,
  onHeadingChange,
  more,
  onMissing,
}: Omit<DocumentEditorProps, "ref"> & { editor: Editor; handle?: Ref<DocumentHandle> }) {
  const viewport = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [linkAt, setLinkAt] = useState<ToolAnchor | null>(null);
  const [finding, setFinding] = useState(!!defaultFind);
  const [findText, setFindText] = useState(defaultFind ?? { query: "", replacement: "" });
  const inBody = useInBody(editor);
  const idle = useIdle(editor);

  const { goTo, look } = useHeadings(viewport, editor, shown && active, onHeadingChange);
  useImperativeHandle(handle, () => ({ goTo }), [goTo]);
  // 改了标题、换到这一份、缩放以后，正在看的那一节也会变
  useEffect(look, [look, content, zoom, compact]);

  const [focusFirst] = useState(autoFocus);
  useEffect(() => {
    if (focusFirst) editor.commands.focus("end");
  }, [editor, focusFirst]);

  const find = () => {
    const { from, to } = editor.state.selection;
    const picked = editor.state.doc.textBetween(from, to, "\n");
    // 选中了一行里的几个字，就找它
    if (inBody && picked && !picked.includes("\n")) setFindText({ ...findText, query: picked });
    if (!finding) return setFinding(true);
    search.current?.focus();
    // 等刚换上的字画出来
    setTimeout(() => search.current?.select());
  };
  const closeFind = () => {
    const { matches, current } = findingOf(editor.state);
    const at = matches[current];
    setFinding(false);
    const chain = editor.chain();
    // 停在找到的那一处，接着就能改
    if (at) chain.setTextSelection(at);
    chain.focus(undefined, { scrollIntoView: false }).run();
  };

  const can = useEditorState({
    editor,
    selector: ({ editor: now }) => ({
      undo: now.can().undo(),
      redo: now.can().redo(),
      selected: !now.state.selection.empty,
    }),
  });
  useCommands(active ? { find } : {});
  useCommands(active && inBody ? bodyActions(editor, can) : {}, true);

  return (
    <div hidden={!shown} onPointerMove={idle.wake} className="absolute inset-0 flex flex-col">
      <ContextMenu
        menu={
          <CommandItems
            icons
            groups={[["undo", "redo"], ["cut", "copy", "paste", "select-all"], ["find"]]}
          />
        }
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <ScrollArea
            viewportRef={viewport}
            onScroll={look}
            focusable={false}
            className="min-h-0 flex-1"
          >
            <div
              style={{ zoom: zoom / 100 }}
              onMouseDown={(event) => {
                // 点在正文四周的空白上，光标到最后
                if (event.button !== 0 || editor.view.dom.contains(event.target as Node)) return;
                event.preventDefault();
                const { bottom } = editor.view.dom.getBoundingClientRect();
                if (event.clientY > bottom) writeAtEnd(editor);
                else editor.commands.focus(undefined, { scrollIntoView: false });
              }}
              className={cx("cursor-text pt-12 pb-24 select-text", compact ? "px-8" : "px-6")}
            >
              <EditorContent
                editor={editor}
                className={cx(
                  "mx-auto max-w-160 [&>.tiptap]:outline-none",
                  documentLook,
                  compact ? "[&_img]:h-40" : "[&_img]:h-60",
                )}
              />
            </div>
          </ScrollArea>
        </div>
      </ContextMenu>
      {finding && (
        <FindBar
          editor={editor}
          text={findText}
          onTextChange={setFindText}
          input={search}
          onReveal={() => {
            // 标出来的要等编辑器画完
            const mark = editor.view.dom.querySelector("[data-match=current]");
            if (mark && viewport.current) reveal(viewport.current, mark);
          }}
          onClose={closeFind}
        />
      )}
      {(!compact || (active && (inBody || linkAt))) && (
        <DocumentToolbar
          editor={editor}
          faded={idle.faded}
          more={more}
          onLink={setLinkAt}
          onImage={() => picker.current?.click()}
          onMissing={onMissing}
        />
      )}
      <LinkPopover editor={editor} anchor={linkAt} onClose={() => setLinkAt(null)} />
      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={({ target }) => {
          insertImages(editor, target.files);
          // 清掉，同一张图片才能再选一次
          target.value = "";
        }}
      />
    </div>
  );
}

/** 光标到最后。最后是图片、列表这些时，下面补一段空的，才能接着写 */
function writeAtEnd(editor: Editor) {
  const { doc } = editor.state;
  const chain = editor.chain();
  if (doc.lastChild?.type.name !== "paragraph")
    chain.insertContentAt(doc.content.size, { type: "paragraph" });
  chain.focus("end").run();
}

/** 停止输入几秒以后变淡，动一下鼠标就恢复 */
function useIdle(editor: Editor) {
  const [faded, setFaded] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const typed = () => {
      clearTimeout(timer);
      setFaded(false);
      timer = setTimeout(() => setFaded(true), IDLE);
    };
    editor.on("update", typed);
    return () => {
      clearTimeout(timer);
      editor.off("update", typed);
    };
  }, [editor]);
  return { faded, wake: () => setFaded(false) };
}

/** 离得远就滚到中间，本来看得见就不动 */
function reveal(box: HTMLElement, target: Element) {
  const frame = box.getBoundingClientRect();
  const { top, bottom, height } = target.getBoundingClientRect();
  if (top >= frame.top + ABOVE && bottom <= frame.bottom - BELOW) return;
  box.scrollTop += top - frame.top - (frame.height - height) / 2;
}

/** 正在看哪个标题那一节，和怎么滚过去 */
function useHeadings(
  viewport: RefObject<HTMLDivElement | null>,
  editor: Editor,
  watching: boolean,
  onChange: (heading: number) => void,
) {
  const latest = useRef({ watching, onChange });
  useLayoutEffect(() => {
    latest.current = { watching, onChange };
  });
  /** 刚从大纲里点的。快到底的几节滚不到顶上，自己再滚动之前都算在看它 */
  const picked = useRef<{ heading: number; top: number }>(undefined);
  const [api] = useState(() => {
    const headings = () => [...editor.view.dom.querySelectorAll("h1, h2, h3")];
    const look = () => {
      const box = viewport.current;
      if (!box || !latest.current.watching || editor.isDestroyed) return;
      if (picked.current && Math.abs(picked.current.top - box.scrollTop) < 2)
        return latest.current.onChange(picked.current.heading);
      picked.current = undefined;
      const { top, height } = box.getBoundingClientRect();
      const most = box.scrollHeight - box.clientHeight;
      // 看的位置从顶上慢慢移到底下，滚到底时正好轮到最后一节
      const line = top + READING + (most > 0 ? box.scrollTop / most : 0) * (height - READING);
      const at = headings().findLastIndex((one) => one.getBoundingClientRect().top <= line);
      latest.current.onChange(Math.max(at, 0));
    };
    return {
      look,
      goTo(heading: number) {
        const box = viewport.current;
        const target = headings()[heading];
        if (!box || !target) return;
        editor
          .chain()
          .setTextSelection(editor.view.posAtDOM(target, 0))
          .focus(undefined, { scrollIntoView: false })
          .run();
        box.scrollTop +=
          target.getBoundingClientRect().top - box.getBoundingClientRect().top - ABOVE;
        picked.current = { heading, top: box.scrollTop };
        look();
      },
    };
  });
  // 换回来看它时也看一眼
  useEffect(() => {
    if (watching) api.look();
  }, [watching, api]);
  return api;
}

/** 把选好的、粘贴进来的图片放到光标那里。没有图片时返回 false */
function insertImages(editor: Editor | null, files: FileList | null | undefined): boolean {
  const images = [...(files ?? [])].filter(({ type }) => type.startsWith("image/"));
  if (!editor || images.length === 0) return false;
  void Promise.all(
    images.map(
      (file) =>
        new Promise<{ src: string; alt: string }>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ src: String(reader.result), alt: file.name });
          reader.readAsDataURL(file);
        }),
    ),
  ).then((loaded) => {
    if (editor.isDestroyed) return;
    editor
      .chain()
      .focus()
      .insertContent(loaded.map((attrs) => ({ type: "image", attrs })))
      .run();
  });
  return true;
}
