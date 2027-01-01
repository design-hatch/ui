/** 假装去服务器拿数据，time 是要等多久，单位毫秒 */
export const wait = (time: number) => new Promise<void>((resolve) => setTimeout(resolve, time));
