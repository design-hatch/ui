"use client";

import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { type Editor, Extension } from "@tiptap/react";
import { useEffect, useMemo, useRef, useState } from "react";

export type ImageUpload = { id: number; file: File; failed: boolean };

// 富文本里的图片上传：先在原位占一块，传好了换成图片。传的时候可以接着写，位置会跟着走

type Change = { add: { id: number; pos: number } } | { remove: number };
const places = new PluginKey<DecorationSet>("imagePlaces");

function placeholder() {
  const box = document.createElement("div");
  box.className = "mt-3 h-20 rounded-ui-md bg-ui-bg-sunken motion-safe:animate-pulse";
  return box;
}

/** 记住每张正在传的图片放在哪里 */
export const ImagePlaces = Extension.create({
  name: "imagePlaces",
  addProseMirrorPlugins: () => [
    new Plugin<DecorationSet>({
      key: places,
      state: {
        init: () => DecorationSet.empty,
        apply(tr, set) {
          const next = set.map(tr.mapping, tr.doc);
          const change: Change | undefined = tr.getMeta(places);
          if (!change) return next;
          if ("add" in change) {
            const { id, pos } = change.add;
            return next.add(tr.doc, [Decoration.widget(pos, placeholder, { id })]);
          }
          return next.remove(next.find(undefined, undefined, ({ id }) => id === change.remove));
        },
      },
      props: { decorations: (state) => places.getState(state) },
    }),
  ],
});

const placeOf = (editor: Editor, wanted: number) =>
  places.getState(editor.state)?.find(undefined, undefined, ({ id }) => id === wanted)[0]?.from;

const send = (editor: Editor, change: Change) =>
  editor.view.dispatch(editor.state.tr.setMeta(places, change).setMeta("addToHistory", false));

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

export function useImageUploads(upload: ((file: File) => Promise<string>) | undefined) {
  /** 正在传的和没传成的，写在编辑区下面 */
  const [uploads, setUploads] = useState<readonly ImageUpload[]>([]);
  const latest = useRef(upload);
  useEffect(() => {
    latest.current = upload;
  });

  return {
    uploads,
    ...useMemo(() => {
      const drop = (id: number) => setUploads((all) => all.filter((item) => item.id !== id));
      const mark = (id: number, failed: boolean) =>
        setUploads((all) => all.map((item) => (item.id === id ? { ...item, failed } : item)));

      const run = async (editor: Editor, { id, file }: ImageUpload) => {
        let src: string;
        try {
          if (!latest.current) throw new Error("没有传 onUploadImage");
          src = await latest.current(file);
        } catch {
          mark(id, true);
          return;
        }
        drop(id);
        // 编辑器关掉了，或者外面换了一份内容，就不放了
        if (editor.isDestroyed) return;
        const pos = placeOf(editor, id);
        if (pos === undefined) return;
        send(editor, { remove: id });
        editor.commands.insertContentAt(
          pos,
          { type: "image", attrs: { src, alt: nameOf(file) } },
          // 人可能正在别处写，光标不动
          { updateSelection: false },
        );
      };

      return {
        /** 上传几张图片，放在 pos；不写就放在光标那里 */
        add(editor: Editor, files: readonly File[], pos = editor.state.selection.to) {
          for (const file of files) {
            lastId += 1;
            const item: ImageUpload = { id: lastId, file, failed: false };
            setUploads((all) => [...all, item]);
            send(editor, { add: { id: item.id, pos: between(editor, pos) } });
            void run(editor, item);
          }
        },
        retry(editor: Editor, item: ImageUpload) {
          mark(item.id, false);
          void run(editor, item);
        },
        discard(editor: Editor, { id }: ImageUpload) {
          drop(id);
          send(editor, { remove: id });
        },
      };
    }, []),
  };
}
