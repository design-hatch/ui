import { useState } from "react";
import { toast } from "@/components/ui/toast";
import type { Request } from "./attempt";
import { useLatestSave } from "./use-latest-save";

/** 一组改完立即生效的开关。拨了马上变，没存上再拨回去、说明原因 */
export function useSwitches(
  initial: Readonly<Record<string, boolean>>,
  onSave: Request<[key: string, on: boolean]>,
) {
  const [shown, setShown] = useState(initial);
  const show = (key: string, on: boolean) => setShown((before) => ({ ...before, [key]: on }));
  type Switched = { label: string; on: boolean };
  const save = useLatestSave<Switched>(
    (key, { on }) => onSave(key, on),
    (key, { on }, reason, wanted) => {
      show(key, on);
      toast.error(`没有${wanted.on ? "打开" : "关掉"}“${wanted.label}”：${reason}`);
    },
  );
  const change = (key: string, label: string, on: boolean) => {
    show(key, on);
    void save(key, { label, on: !on }, { label, on });
  };
  return { shown, change };
}
