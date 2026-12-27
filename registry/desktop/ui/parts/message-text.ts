type Clipboard = { files: number; types: readonly string[]; text: string };

// 消息输入栏里不依赖界面的判断，Node 能直接测。

/**
 * 粘贴进来的是不是要当文件收。从表格、文档里复制的一段，剪贴板里除了文字还有一张它的截图，
 * 这时要的是文字；从网页里复制的图片只有网页代码，没有纯文字，要的是图片
 */
export const pastesFiles = (clipboard: Clipboard) =>
  clipboard.files > 0 && !(clipboard.types.includes("text/html") && clipboard.text.trim() !== "");

/** 按下回车是换行还是发送。拼音选字的那一下，在调用之前就要让开 */
export const breaksLine = (event: { shiftKey: boolean; altKey: boolean }) =>
  event.shiftKey || event.altKey;

/** 输入栏最高多少：窗口的三分之一。窗口很矮时也留出两行字和下面的工具 */
export const tallest = (windowHeight: number) => Math.max(120, Math.floor(windowHeight / 3));
