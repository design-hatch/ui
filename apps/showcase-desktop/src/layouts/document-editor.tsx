import type { Transaction } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { type Editor, EditorContent, posToDOMRect, useEditor, useEditorState } from "@tiptap/react";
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
import { isComposing } from "@ui/base-web/composing";
import { ContextMenu } from "@ui/desktop/context-menu";
import { cx } from "@ui/desktop/lib";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { toast } from "@ui/desktop/toast";
import type { ToolAnchor } from "@ui/desktop/toolbar";
import { CommandItems, useCommands, usePaletteEntries } from "./commands";
import { findingOf, setQuery } from "./document-find";
import { documentFormats, documentLook } from "./document-format";
import { syncTo } from "./document-sync";
import type { DocumentContent } from "./document-text";
import { documentEntries, DocumentToolbar } from "./document-toolbar";
import { FindBar, type FindText } from "./find-bar";
import { LinkPopover } from "./link-popover";
import { GAP } from "./pane-widths";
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
  /** 光标在第几个位置 */
  caret: () => number;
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
  /** 一打开光标就在里面：新建的、另存的在最后，写着别的一份时换过来的在开头，
   * 分屏出来的接着原来那里，写第几个位置 */
  autoFocus?: "start" | "end" | number;
  /** 一打开就在找什么 */
  defaultFind?: FindText;
  /** 正在看第几个标题那一节 */
  onHeadingChange: (heading: number) => void;
  /** 工具条“更多”里另外的几项 */
  more?: ReactNode;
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
      // moved 新旧两版的类型不一样，这里只看是不是在正文里拖
      handleDrop: (view: EditorView, event: DragEvent, _slice: unknown, moved: unknown) => {
        if (moved || !event.dataTransfer?.files.length) return false;
        // 不接住的话，浏览器会离开这一页去打开那个文件
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
        insertImages(holder.current, event.dataTransfer.files, at?.pos);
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
    const change = syncTo(state, schema.nodeFromJSON(content));
    if (change) view.dispatch(change.setMeta("addToHistory", false).setMeta("preventUpdate", true));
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
}: Omit<DocumentEditorProps, "ref"> & { editor: Editor; handle?: Ref<DocumentHandle> }) {
  const viewport = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [linkAt, setLinkAt] = useState<ToolAnchor | null>(null);
  // 换到别的标签，按钮藏起来了，贴着它的也收起
  if (!shown && linkAt) setLinkAt(null);
  const [finding, setFinding] = useState(!!defaultFind);
  const [findText, setFindText] = useState(defaultFind ?? { query: "", replacement: "" });
  const inBody = useInBody(editor);
  const inside = useInside();
  const idle = useIdle(editor);

  const { goTo, look } = useHeadings(viewport, editor, shown && active, onHeadingChange);
  useImperativeHandle(handle, () => ({ goTo, caret: () => editor.state.selection.head }), [
    editor,
    goTo,
  ]);
  // 改了标题、换到这一份、缩放以后，正在看的那一节也会变
  useEffect(look, [look, content, zoom, compact]);

  const [focusFirst] = useState(autoFocus);
  useEffect(() => {
    if (focusFirst !== undefined) editor.commands.focus(focusFirst);
  }, [editor, focusFirst]);

  /** 上一次停到某一处时，光标在哪里。后来自己动过的，关掉时就不挪它 */
  const placed = useRef("");
  const showMatch = () => {
    placed.current = selectionOf(editor);
    // 标出来的要等编辑器画完
    const mark = editor.view.dom.querySelector("[data-match=current]");
    if (!mark || !viewport.current) return;
    // 查找栏浮在纸面上，停着的那一处不能藏在它后面。栏窄时它会折成几行，所以现量
    const bar = search.current?.closest("[role=search]");
    const under = bar && bar.getBoundingClientRect().bottom + GAP;
    reveal(viewport.current, mark, under ?? viewport.current.getBoundingClientRect().top + ABOVE);
  };
  const find = () => {
    const { from, to } = editor.state.selection;
    const picked = editor.state.doc.textBetween(from, to, "\n");
    // 选中了一行里的几个字，就找它
    const wanted = inBody && picked && !picked.includes("\n") ? picked : undefined;
    if (wanted) setFindText({ ...findText, query: wanted });
    if (!finding) return setFinding(true);
    if (wanted) {
      setQuery(editor.state, editor.view.dispatch, wanted);
      showMatch();
    }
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
    if (at && placed.current === selectionOf(editor)) chain.setTextSelection(at);
    chain.focus(undefined, { scrollIntoView: false }).run();
  };

  const can = useEditorState({
    editor,
    selector: ({ editor: now }) => ({
      undo: now.can().undo(),
      redo: now.can().redo(),
      selected: !now.state.selection.empty,
      inTable: now.isActive("table"),
    }),
  });
  useCommands(active ? { find } : {});
  useCommands(active && inBody ? bodyActions(editor, can) : {}, true);
  // 命令面板打开时光标已经不在正文里了，所以看的是这一份在不在用
  usePaletteEntries(
    active
      ? documentEntries(editor, {
          inTable: can.inTable,
          // 没有按钮可以贴，贴着光标
          onLink: () => setLinkAt(caretIn(editor)),
          onImage: () => picker.current?.click(),
        })
      : [],
  );

  return (
    <div
      hidden={!shown}
      onPointerMove={idle.wake}
      onKeyDown={(event) => {
        if (!finding || event.key !== "Escape" || isComposing(event)) return;
        const at = event.target as Node;
        // 光标已经点回正文里了，按一次 Esc 也关查找栏。编辑器总把 Esc 拦下来，正文里的不看有没有人用过。
        // 从这里打开的菜单也会传到这里，那是要关菜单
        const mine = editor.view.dom.contains(at)
          ? true
          : event.currentTarget.contains(at) && !event.defaultPrevented;
        if (!mine) return;
        event.preventDefault();
        closeFind();
      }}
      onFocus={inside.onFocus}
      onBlur={inside.onBlur}
      className="absolute inset-0 flex flex-col"
    >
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
              className={cx(
                "cursor-text pb-24 select-text",
                // 分屏时查找栏占了大半宽，标题要能滚到它下面
                compact && finding ? "pt-28" : "pt-12",
                compact ? "px-8" : "px-6",
              )}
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
          onReveal={showMatch}
          onClose={closeFind}
        />
      )}
      {(!compact || (active && (inBody || inside.here))) && (
        <DocumentToolbar
          editor={editor}
          faded={idle.faded}
          more={more}
          onLink={setLinkAt}
          onImage={() => picker.current?.click()}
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

const selectionOf = ({ state: { selection } }: Editor) => `${selection.from} ${selection.to}`;

/** 光标、选中的字在哪里，给贴着它的浮层用 */
const caretIn = ({ view, state }: Editor): ToolAnchor => ({
  getBoundingClientRect: () => posToDOMRect(view, state.selection.from, state.selection.to),
  contextElement: view.dom,
});

/** 焦点在不在这一块里。从里面打开的菜单、选项和浮层也算 */
function useInside() {
  const [here, setHere] = useState(false);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(leaving.current), []);
  return {
    here,
    onFocus: () => {
      clearTimeout(leaving.current);
      setHere(true);
    },
    onBlur: () => {
      clearTimeout(leaving.current);
      // 等焦点落到新的地方。切到别的应用不算离开
      leaving.current = setTimeout(() => document.hasFocus() && setHere(false));
    },
  };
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

/** 离得远就滚到中间，本来看得见就不动。from 是从哪里往下才算看得见 */
function reveal(box: HTMLElement, target: Element, from: number) {
  const frame = box.getBoundingClientRect();
  const { top, bottom, height } = target.getBoundingClientRect();
  if (top >= from && bottom <= frame.bottom - BELOW) return;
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

/** 把选好的、粘贴进来的图片放到光标那里，拖进来的放到松手的地方 at。没有图片时返回 false */
function insertImages(
  editor: Editor | null,
  files: FileList | null | undefined,
  at?: number,
): boolean {
  const images = [...(files ?? [])].filter(({ type }) => type.startsWith("image/"));
  if (!editor || images.length === 0) return false;
  let place = at;
  // 读文件时正文又改了，位置跟着挪
  const follow = ({ transaction }: { transaction: Transaction }) => {
    if (place !== undefined) place = transaction.mapping.map(place);
  };
  editor.on("transaction", follow);
  void Promise.all(
    images.map(
      (file) =>
        new Promise<{ src: string; alt: string } | undefined>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ src: String(reader.result), alt: file.name });
          reader.onerror = () => resolve(undefined);
          reader.readAsDataURL(file);
        }),
    ),
  ).then((loaded) => {
    editor.off("transaction", follow);
    if (editor.isDestroyed) return;
    const read = loaded.filter((one) => one !== undefined);
    if (read.length < loaded.length) toast.error("有图片读不出来，没有放进来");
    if (read.length === 0) return;
    const nodes = read.map((attrs) => ({ type: "image", attrs }));
    const chain = editor.chain().focus();
    if (place === undefined) chain.insertContent(nodes).run();
    else chain.insertContentAt(place, nodes).run();
  });
  return true;
}
