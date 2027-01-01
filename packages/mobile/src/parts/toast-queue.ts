/*
 * 轻提示的排队：同时来了几条先显示哪条，停多久，弹出键盘时让到哪里。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。显示在 toast.tsx。
 */

/**
 * 一条轻提示是哪一种
 *
 * - `text`：只有文字，例如“已复制”
 * - `success`：事情做成了
 * - `error`：没做成
 * - `loading`：正在做，一直显示到任务结束
 */
export type ToastType = "text" | "success" | "error" | "loading";

export type ToastItem = {
  /** 编号，每条都不同，用作 key */
  id: number;
  /** 哪一种轻提示 */
  type: ToastType;
  /** 显示的文字 */
  message: string;
};

export type ToastTask = {
  /** 任务成功，换成结果 */
  success: (message: string) => void;
  /** 任务失败，换成结果 */
  error: (message: string) => void;
  /** 直接收起，不说明结果 */
  dismiss: () => void;
};

export type ToastActions = {
  /** 纯文字，例如“已复制” */
  text: (message: string) => void;
  /** 事情做成了，例如“已保存” */
  success: (message: string) => void;
  /** 没做成，写清原因或者怎么办，例如“没有网络，请稍后再试” */
  error: (message: string) => void;
  /** 一直显示到任务结束：const task = toast.loading("正在上传…")，结束时调用 task.success("已上传") */
  loading: (message: string) => ToastTask;
};

/** 结果停多久，单位毫秒；进行中的不计时 */
export const TOAST_STAY = 3000;

/** 同时只显示一条：新的结果顶掉旧的。进行中的任务单独记着，结果停完以后还没结束的会再出现 */
export function createToastQueue() {
  let lastId = 0;
  let notice: ToastItem | undefined;
  let tasks: readonly ToastItem[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const update = () => listeners.forEach((listener) => listener());

  const create = (type: ToastType, message: string): ToastItem => ({
    id: ++lastId,
    type,
    message,
  });
  const show = (type: Exclude<ToastType, "loading">, message: string) => {
    clearTimeout(timer);
    notice = create(type, message);
    timer = setTimeout(() => {
      notice = undefined;
      update();
    }, TOAST_STAY);
    update();
  };

  const toast: ToastActions = {
    text: (message) => show("text", message),
    success: (message) => show("success", message),
    error: (message) => show("error", message),
    loading: (message) => {
      const task = create("loading", message);
      tasks = [...tasks, task];
      update();
      const end = () => {
        tasks = tasks.filter((item) => item !== task);
        update();
      };
      return {
        success: (result) => {
          end();
          show("success", result);
        },
        error: (result) => {
          end();
          show("error", result);
        },
        dismiss: end,
      };
    },
  };
  return {
    toast,
    /** 现在该显示哪一条 */
    current: () => notice ?? tasks.at(-1),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type ToastRaiseParams = {
  /** 键盘从屏幕底边算起占了多高，没弹出时是 0 */
  covered: number;
  /** 平时离屏幕底边多远 */
  rest: number;
  /** 停在键盘上面多远 */
  clear: number;
};

/**
 * 键盘弹出时要往上抬多少：停在键盘上面 clear，本来就在那上面的不动。
 * covered 是键盘从屏幕底边算起占了多高，rest 是平时离屏幕底边多远
 */
export function toastRaise({ covered, rest, clear }: ToastRaiseParams): number {
  return Math.max(0, covered + clear - rest);
}
