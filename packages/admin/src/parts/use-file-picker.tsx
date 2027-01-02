"use client";

import { type ClipboardEvent, type DragEvent, useState } from "react";
import { checkFiles, type FileRules } from "@ui/base-web/file-check";
import { explainRejected, type Noun, type RejectedFile, rejectMessage } from "./file-rules.ts";

// 点开选、拖进来、粘贴都走 take 这一条路，检查完再交出去

export type PickFiles = FileRules & {
  /** 选了文件，格式、大小和个数都查过。从这里开始上传，组件自己不上传 */
  onSelect: (files: File[]) => void;
  /** 有文件没有收下。原因组件已经写出来了，这里用来另外记录或提示 */
  onReject?: (rejected: RejectedFile[]) => void;
  /** 一次能不能选几个。拖进来和粘贴的也照它检查 */
  multiple?: boolean;
  /** 还能放几个，多出来的不收。不传就不限 */
  room?: number;
  /** 放不下时说的话，例如“最多 9 张” */
  fullMessage?: string;
  /** 暂时不收，例如正在上传。和禁用不同：输入框不停用，键盘焦点留得住 */
  busy?: boolean;
};

/** 只收图片时按“张”说 */
const nounOf = (accept?: string): Noun =>
  accept?.split(",").every((type) => type.trim().startsWith("image/")) ? "图片" : "文件";

/** 拖的是不是文件。拖文字、链接时不管 */
const hasFiles = ({ dataTransfer }: DragEvent) => dataTransfer.types.includes("Files");

/** 拖进来的里面，哪些名字是文件夹。它在 files 里看起来也是一个文件 */
const foldersOf = ({ dataTransfer }: DragEvent) =>
  new Set(
    Array.from(dataTransfer.items, (item) => item.webkitGetAsEntry())
      .filter((entry) => entry?.isDirectory)
      .map((entry) => entry?.name ?? ""),
  );

export function useFilePicker({
  accept,
  maxMB,
  onSelect,
  onReject,
  multiple = false,
  room = Infinity,
  fullMessage,
  busy = false,
  disabled,
}: PickFiles & { disabled: boolean }) {
  const noun = nounOf(accept);
  const closed = disabled || busy;
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState<string>();

  function take(files: readonly File[], folders?: ReadonlySet<string>) {
    if (closed || files.length === 0) return;
    const several = multiple || room <= 0;
    const full = several
      ? fullMessage
      : noun === "图片"
        ? "一次只能选一张图片"
        : "一次只能选一个文件";
    const result = checkFiles(files, { accept, maxMB, folders, room: several ? room : 1 });
    const { accepted } = result;
    const rejected = result.rejected.map(({ file, reason }) => ({
      file,
      reason,
      message: rejectMessage(reason, { accept, maxMB, noun, full }),
    }));
    setProblem(explainRejected(rejected, files.length));
    if (accepted.length > 0) onSelect(accepted);
    if (rejected.length > 0) onReject?.(rejected);
  }

  return {
    /** 文件正拖在上方 */
    over: over && !closed,
    /** 上一次有文件没收下的原因，再选一次就换掉 */
    problem,
    clearProblem: () => setProblem(undefined),
    /** 写在外框上：接住拖进来和粘贴的 */
    zone: {
      onDragOver: (event: DragEvent) => {
        if (!hasFiles(event)) return;
        // 不收的时候也要拦下，不然松手后浏览器会离开这一页，直接打开那个文件
        event.preventDefault();
        event.dataTransfer.dropEffect = closed ? "none" : "copy";
        if (!closed) setOver(true);
      },
      onDragLeave: (event: DragEvent) => {
        // 只是移到了里面的子元素上，不算离开，不然会一闪一闪
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setOver(false);
      },
      onDrop: (event: DragEvent) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setOver(false);
        take(Array.from(event.dataTransfer.files), foldersOf(event));
      },
      onPaste: (event: ClipboardEvent) => {
        const files = Array.from(event.clipboardData.files);
        if (files.length === 0) return;
        event.preventDefault();
        take(files);
      },
    },
    /** 传给选文件的输入框 */
    input: { accept, multiple, disabled, busy, take },
  };
}
