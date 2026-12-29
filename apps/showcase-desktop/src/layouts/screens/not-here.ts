import { toast } from "@/components/ui/toast";

/** 展示应用里没做的一步 */
export const notYet = () => toast.text("这里还没做");
/** 归桌面外壳管的：关窗口、缩放、全屏，浏览器里做不了 */
export const needsShell = () => toast.text("装进桌面外壳后才能用");
