import { useEffect, useState } from "react";

/** 设计稿里一打开就展开着的那几屏：只有第一次画的时候是 true，换了账号、铃铛换了地方不再展开一次 */
export function useOpening(): boolean {
  const [opening, setOpening] = useState(true);
  useEffect(() => setOpening(false), []);
  return opening;
}
