export type NumberTarget = {
  change?: (value: number | null) => void;
  commit?: (value: number | null) => void;
  min?: number;
  max?: number;
  decimals: number;
};

// 数字框里还没写完的数，归谁。不依赖界面，测试直接加载这个文件

/** 改到范围里，多出来的小数四舍五入，和离开输入框时一样 */
export function tidyNumber(
  value: number | null,
  { min = -Infinity, max = Infinity, decimals }: Pick<NumberTarget, "min" | "max" | "decimals">,
): number | null {
  if (value === null) return null;
  const rounded = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: decimals,
    useGrouping: false,
  }).format(value);
  return Math.min(Math.max(Number(rounded), min), max);
}

/**
 * 写了一半时，数字框可能换去改另一个对象，也可能整个被拿掉。
 * 所以记下写的时候是给谁的，收尾时交给它，不交给后来换上的那一个
 */
export function createNumberDraft() {
  let draft: { value: number | null; kept?: number | null; target: NumberTarget } | undefined;

  const commit = (value: number | null) => {
    const { target } = draft ?? {};
    // 先丢开：回调里可能又引起一次更新
    draft = undefined;
    target?.commit?.(value);
  };

  return {
    /** 改了一次，还没写完。leaving 是离开时改到范围里的那一次，还是给原来的对象 */
    change(value: number | null, target: NumberTarget, leaving = false) {
      const to = (leaving && draft?.target) || target;
      draft = { value, target: to };
      to.change?.(value);
    },
    /** 写完了。没有改过的不用交 */
    commit(value: number | null) {
      if (draft) commit(value);
    },
    /** 还有没写完的就替它写完：改到范围里再交 */
    settle() {
      if (!draft) return;
      const { value, target } = draft;
      const tidy = tidyNumber(value, target);
      if (tidy !== value) target.change?.(tidy);
      commit(tidy);
    },
    /** 每次画完，看外面的值还是不是交出去的那个。返回 true 是换成别的了，写的字要丢开 */
    replaced(value: number | null, target: NumberTarget): boolean {
      if (!draft) return false;
      if (draft.kept === undefined) {
        // 刚交出去：外面可能改一改再存，例如空着的存成 0，不算换了。回调也换成看得到新值的
        draft.kept = value;
        draft.target = target;
      } else if (value === draft.value) draft.kept = value;
      return value !== draft.kept;
    },
  };
}
