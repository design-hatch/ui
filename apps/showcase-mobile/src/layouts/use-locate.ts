import { useRef, useState } from "react";
import type { LocateButtonState } from "@ui/mobile-soft/locate-button";
import { toast } from "@ui/mobile-soft/toast";
import type { Spot } from "./map-canvas";

/** 取我现在的位置。没成功时返回原因，页面用轻提示写出来 */
export type Locate = () => Promise<Spot | { failure: string }>;

/** 定位按钮：定位、回到我的位置，拖走以后变回没选中 */
export function useLocate({
  onLocate,
  show,
  startAtMe = false,
}: {
  onLocate: Locate;
  /** 把地图移过去 */
  show: (me: Spot) => void;
  /** 打开时地图中间就是我的位置 */
  startAtMe?: boolean;
}) {
  const [state, setState] = useState<Exclude<LocateButtonState, "denied">>(
    startAtMe ? "active" : "default",
  );
  /** 第几次定位。中途拖走了地图，晚到的结果就不要了 */
  const turn = useRef(0);
  const locate = async () => {
    const mine = ++turn.current;
    setState("loading");
    const result = await onLocate().catch(() => ({ failure: "没有定位到，请再试一次" }));
    if (mine !== turn.current) return;
    if ("failure" in result) {
      setState("default");
      toast.error(result.failure);
      return;
    }
    setState("active");
    show(result);
  };
  const leave = () => {
    turn.current++;
    setState("default");
  };
  return { state, locate, leave };
}
