const letters = new Intl.Segmenter("zh", { granularity: "grapheme" });

// 名称放不下时从哪里截。不依赖界面，测试直接加载这个文件。上面按看到的字数，表情不会拆成两半

/** 后缀前面多留几个字，一批名称前面都一样时靠它分辨，例如“…终稿.docx” */
const KEEP = 2;
/** 比这还长的不像后缀，不单独留 */
const LONGEST = 8;
/**
 * 分成两段：head 放不下时截断，tail 一直看得到。前半段和后缀由 splitName 拆好。
 * 文件夹也留结尾；没有后缀的普通标题不留，照常截掉后面
 */
export function labelParts(
  { stem, extension }: { stem: string; extension: string },
  folder = false,
) {
  if (extension.length > LONGEST || (extension === "" && !folder))
    return { head: stem + extension, tail: "" };
  const all = Array.from(letters.segment(stem), ({ segment }) => segment);
  // 前面至少留两个字，太短的不用分
  const cut = all.length > KEEP + 1 ? all.length - KEEP : all.length;
  return { head: all.slice(0, cut).join(""), tail: all.slice(cut).join("") + extension };
}
