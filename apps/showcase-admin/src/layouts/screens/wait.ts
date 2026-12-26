/** 示例里假装在等接口 */
export const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));
