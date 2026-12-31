// 轻提示的排队。不引用会在 Node 里加载不了的包，test/ 里直接测。

export type ToastType = "text" | "success" | "error" | "loading";
export type ToastItem = { id: number; type: ToastType; message: string };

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
  success: (message: string) => void;
  error: (message: string) => void;
  /** 一直显示到任务结束：const task = toast.loading("正在上传…")，结束时调用 task.success("已上传") */
  loading: (message: string) => ToastTask;
};

/** 结果停多久，单位毫秒；进行中的不计时 */
export const TOAST_STAY = 3000;

/**
 * 同时只显示一条：新的结果顶掉旧的。进行中的任务单独记着，结果停完以后还没结束的会再出现。
 * announce 是新出现一条时让读屏念
 */
export function createToastQueue(announce: (message: string) => void) {
  let lastId = 0;
  let notice: ToastItem | undefined;
  let tasks: readonly ToastItem[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const update = () => listeners.forEach((listener) => listener());

  const create = (type: ToastType, message: string): ToastItem => {
    announce(message);
    return { id: ++lastId, type, message };
  };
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

/**
 * 键盘弹出时要往上抬多少：停在键盘上面 clear，本来就在那上面的不动。
 * covered 是键盘从屏幕底边算起占了多高，rest 是平时离屏幕底边多远
 */
export function toastRaise({
  covered,
  rest,
  clear,
}: {
  covered: number;
  rest: number;
  clear: number;
}): number {
  return Math.max(0, covered + clear - rest);
}
