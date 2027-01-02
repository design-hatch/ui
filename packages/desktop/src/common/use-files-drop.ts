"use client";

import { type FileRules, mayAccept } from "@ui/base-web/file-check";
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { addZone, type FileDrag, foldersIn, type Problem } from "../parts/drop-zones.ts";
import { checkFiles, explainRejected, type RejectedFile } from "../parts/file-rules.ts";

export type { FileDrag, FileRules, RejectedFile };

export type FilesDrop = FileRules & {
  /** 一次能不能放几个 */
  multiple?: boolean;
  disabled?: boolean;
  /** window 是整个窗口都能接，self 是只接落在自己上面的 */
  scope?: "window" | "self";
  /** 格式、大小和个数都查过 */
  onSelect: (files: File[]) => void;
  /** 有文件没有收下，message 是写好的一句，可以直接放进轻提示 */
  onReject?: (rejected: RejectedFile[], message: Problem) => void;
};

/** 松手前知道多少就说多少 */
function look(data: DataTransfer, { accept, multiple = true }: FilesDrop): FileDrag {
  const files = Array.from(data.items).filter((item) => item.kind === "file");
  const count = files.length || undefined;
  if (!multiple && files.length > 1)
    return { count, problem: { title: "一次只能选一个", reason: "请只拖一个文件" } };
  const types = files.map(({ type }) => type);
  if (mayAccept(types, accept)) return { count };
  // 借用松手以后的那句话
  const { rejected } = checkFiles([new File([], "", { type: types[0] })], { accept });
  return { count, problem: explainRejected(rejected, 1) };
}

/**
 * 接住从系统里拖进来、粘贴进来和点开选的文件，检查完再交出去。拖进来的自己接，点开选的交给 take，粘贴的交给 paste。
 * box 是拖放区自己，drag 是现在拖在上面的，没有就是 null。
 * cover 是盖在内容上的：自己不接鼠标，落在它盖住的那一块里就算它的
 */
export function useFilesDrop(
  box: RefObject<HTMLElement | null>,
  options: FilesDrop,
  { cover = false }: { cover?: boolean } = {},
) {
  const [drag, setDrag] = useState<FileDrag | null>(null);
  const [problem, setProblem] = useState<Problem>();

  const take = (files: readonly File[], folders?: ReadonlySet<string>) => {
    if (options.disabled || files.length === 0) return;
    const { accepted, rejected } = checkFiles(files, { ...options, folders });
    const message = explainRejected(rejected, files.length);
    setProblem(message);
    if (accepted.length > 0) options.onSelect(accepted);
    if (message) options.onReject?.(rejected, message);
  };

  /** 里面的文件夹不收：它在 files 里看起来也像一个文件 */
  const paste = (data: DataTransfer) => take(Array.from(data.files), foldersIn(data));

  const latest = useRef({ options, take });
  useLayoutEffect(() => {
    latest.current = { options, take };
  });
  useEffect(
    () =>
      addZone({
        box,
        area: () => (cover ? (box.current?.offsetParent ?? null) : box.current),
        now: () => {
          const { scope = "window", disabled = false } = latest.current.options;
          return {
            scope,
            disabled: disabled || !!box.current?.closest("fieldset:disabled"),
            look: (data) => look(data, latest.current.options),
          };
        },
        // 一直在收 dragover，没有变化时不用重画
        show: (next) =>
          setDrag((last) =>
            last?.count === next?.count &&
            last?.problem?.title === next?.problem?.title &&
            !last === !next
              ? last
              : next,
          ),
        drop: (files, folders) => latest.current.take(files, folders),
      }),
    [box, cover],
  );

  return { drag: options.disabled ? null : drag, problem, take, paste };
}
