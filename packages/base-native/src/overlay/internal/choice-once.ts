/*
 * 菜单里选了一项以后，等菜单收完再执行，而且只执行一次。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。
 */

export type ChoiceOnce = {
  /** 选一项。菜单正在收起时又点了别的，只算第一次，返回假 */
  pick: (run: () => void) => boolean;
  /** 菜单收完了：执行选中的那一项，没选过就什么都不做 */
  finish: () => void;
  /** 菜单又打开了：收起到一半时选的不算了，重新选 */
  reset: () => void;
};

export function createChoiceOnce(): ChoiceOnce {
  let chosen: (() => void) | undefined;
  return {
    pick(run) {
      if (chosen) return false;
      chosen = run;
      return true;
    },
    finish() {
      const run = chosen;
      chosen = undefined;
      run?.();
    },
    reset() {
      chosen = undefined;
    },
  };
}
