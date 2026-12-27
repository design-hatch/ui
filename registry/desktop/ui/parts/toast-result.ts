type ToastManager<Content> = {
  add: (toast: Content) => string;
  close: (id: string) => void;
};

// 进行中的轻提示换成结果。不依赖界面，测试直接加载这个文件

/**
 * 把 id 那一条换成结果，返回结果是哪一条。还看得见的原地换；
 * 已经关掉的、被新的挤出去看不见的，另外出一条，不然失败了也没人知道
 */
export function putResult<Content extends { id?: string }>(
  manager: ToastManager<Content>,
  /** 被挤出去的几条 */
  hidden: ReadonlySet<string>,
  id: string,
  result: Content,
): string {
  if (!hidden.has(id)) return manager.add({ ...result, id });
  manager.close(id);
  return manager.add(result);
}
