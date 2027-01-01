"use client";

import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { type Editor, Extension } from "@tiptap/react";
import { useEffect, useMemo, useRef, useState } from "react";

export type PendingImage = { id: number; file: File; failed: boolean };

// 富文本里的图片上传：先在原位占一块，传好了换成图片。传的时候可以接着写，位置会跟着走

type Change = { add: { id: number; pos: number } } | { put: number } | { remove: number };
const placeholders = new PluginKey<DecorationSet>("imagePlaceholders");

function placeholder() {
  const box = document.createElement("div");
  box.className = "mt-3 h-20 rounded-ui-md bg-ui-bg-sunken motion-safe:animate-pulse";
  return box;
}
// side 是 -1：在同一个位置插进东西，例如最后自动补的空行，占位留在它前面
const placeAt = (pos: number, id: number) => Decoration.widget(pos, placeholder, { id, side: -1 });

/** 记住每张正在传的图片放在哪里 */
export const ImagePlaceholders = Extension.create({
  name: "imagePlaceholders",
  addProseMirrorPlugins: () => [
    new Plugin<DecorationSet>({
      key: placeholders,
      state: {
        init: () => DecorationSet.empty,
        apply(tr, set) {
          const next = set.map(tr.mapping, tr.doc);
          const change: Change | undefined = tr.getMeta(placeholders);
          if (!change) return next;
          if ("add" in change) {
            const { id, pos } = change.add;
            return next.add(tr.doc, [placeAt(pos, id)]);
          }
          const wanted = "put" in change ? change.put : change.remove;
          const [own] = set.find(undefined, undefined, ({ id }) => id === wanted);
          if (!own) return next;
          // 几张一起选的，谁先传好都行：排在后面的占位挪到这一张后面，先后还是选的时候那样
          const later =
            "put" in change
              ? set
                  .find(own.from, own.from, ({ id }) => id > wanted)
                  .map(({ spec }): number => spec.id)
              : [];
          return next
            .remove(
              next.find(undefined, undefined, ({ id }) => id === wanted || later.includes(id)),
            )
            .add(
              tr.doc,
              later.map((id) => placeAt(tr.mapping.map(own.from), id)),
            );
        },
      },
      props: { decorations: (state) => placeholders.getState(state) },
    }),
  ],
});

const placeOf = (editor: Editor, wanted: number) =>
  placeholders.getState(editor.state)?.find(undefined, undefined, ({ id }) => id === wanted)[0]
    ?.from;

const send = (editor: Editor, change: Change) =>
  editor.view.dispatch(
    editor.state.tr.setMeta(placeholders, change).setMeta("addToHistory", false),
  );

/** 图片自己占一段，不把一句话从中间断开：空行放在它前面，有字的放在这一段后面 */
function between(editor: Editor, pos: number) {
  const place = editor.state.doc.resolve(pos);
  if (!place.parent.isTextblock) return pos;
  return place.depth === 1 && place.parent.childCount === 0 ? place.before() : place.after();
}

/** 文件名去掉后缀，当作图片的说明 */
const nameOf = (file: File) => file.name.replace(/\.[^.]+$/, "");

export const imagesIn = (files: FileList | undefined | null) =>
  Array.from(files ?? []).filter((file) => file.type.startsWith("image/"));

let lastId = 0;

export function usePendingImages(
  upload: ((file: File) => Promise<string>) | undefined,
  editable: boolean,
) {
  /** 正在传的和没传成的，写在编辑区下面 */
  const [pending, setPending] = useState<readonly PendingImage[]>([]);
  const latest = useRef(upload);
  useEffect(() => {
    latest.current = upload;
  });
  /** 禁用的时候传好的，先等着：表单正在提交，内容不能再变；提交没成功、又能改了，再放进去 */
  const locked = useRef(!editable);
  const waiting = useRef<(() => void)[]>([]);
  useEffect(() => {
    locked.current = !editable;
    if (editable) for (const go of waiting.current.splice(0)) go();
  }, [editable]);

  return {
    pending,
    ...useMemo(() => {
      const drop = (id: number) => setPending((all) => all.filter((item) => item.id !== id));
      const mark = (id: number, failed: boolean) =>
        setPending((all) => all.map((item) => (item.id === id ? { ...item, failed } : item)));

      const run = async (editor: Editor, { id, file }: PendingImage) => {
        let src: string;
        try {
          if (!latest.current) throw new Error("没有传 onInsertImage");
          src = await latest.current(file);
        } catch {
          mark(id, true);
          return;
        }
        while (locked.current) await new Promise<void>((go) => waiting.current.push(go));
        drop(id);
        // 编辑器关掉了，或者外面换了一份内容，就不放了
        if (editor.isDestroyed) return;
        const pos = placeOf(editor, id);
        if (pos === undefined) return;
        editor
          .chain()
          .setMeta(placeholders, { put: id } satisfies Change)
          .insertContentAt(
            pos,
            { type: "image", attrs: { src, alt: nameOf(file) } },
            // 人可能正在别处写，光标不动
            { updateSelection: false },
          )
          .run();
      };

      return {
        /** 上传几张图片，放在 pos；不写就放在光标那里 */
        add(editor: Editor, files: readonly File[], pos = editor.state.selection.to) {
          for (const file of files) {
            lastId += 1;
            const item: PendingImage = { id: lastId, file, failed: false };
            setPending((all) => [...all, item]);
            send(editor, { add: { id: item.id, pos: between(editor, pos) } });
            void run(editor, item);
          }
        },
        retry(editor: Editor, item: PendingImage) {
          mark(item.id, false);
          void run(editor, item);
        },
        discard(editor: Editor, { id }: PendingImage) {
          drop(id);
          send(editor, { remove: id });
        },
      };
    }, []),
  };
}
