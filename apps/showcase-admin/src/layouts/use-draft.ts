import { useEffect, useRef, useState } from "react";
import { dayText } from "./day-text.ts";

/** 存好了给时间，写法是 2026-12-23 14:32；没存上给原因，例如“网络断开了” */
export type SaveResult = { at: string } | { error: string };

type Status =
  | { state: "saved"; at: string; how: "已自动保存" | "已存为草稿" }
  | { state: "changed" }
  | { state: "saving" }
  | { state: "failed"; reason: string };

/** 停下输入多久后自动存 */
const PAUSE = 1500;

/** 页头标题后面的一句 */
const textOf = (status: Status) => {
  if (status.state === "saved") return `${status.at} ${status.how}`;
  if (status.state === "failed") return `没有存上：${status.reason}`;
  return status.state === "saving" ? "保存中" : "有修改未保存";
};

/**
 * 自动存为草稿：停下输入一会儿后存，也能马上存。同一时间只存一份，存的时候又改了，存完再存一遍。
 * 没存上时内容留着，接着改、点“存草稿”、网络恢复了都会再存
 */
export function useDraft<Form>({
  values,
  savedAt,
  now,
  onSave,
  paused = false,
}: {
  /** 换了一份才算改过，没改时要是同一个对象 */
  values: Form;
  /** 上次存好的时间。打开时就有没存的修改时不传 */
  savedAt?: string;
  /** 现在，写法一样。上次不是今天存的，要写明是哪天 */
  now: string;
  onSave: (values: Form) => Promise<SaveResult>;
  /** 正在发布，先不自动存 */
  paused?: boolean;
}) {
  const [status, setStatus] = useState<Status>(
    savedAt
      ? { state: "saved", at: dayText(savedAt, now).replace("今天 ", ""), how: "已自动保存" }
      : { state: "changed" },
  );
  const latest = useRef({ values, onSave, paused });
  useEffect(() => {
    latest.current = { values, onSave, paused };
  });
  /** 最近一次存好的，或者打开时的那一份 */
  const saved = useRef(values);
  const running = useRef<Promise<boolean> | null>(null);

  const store = async (auto: boolean) => {
    const { values: sent, onSave: save } = latest.current;
    setStatus({ state: "saving" });
    const result = await save(sent).catch((): SaveResult => ({ error: "请再试一次" }));
    if ("error" in result) {
      setStatus({ state: "failed", reason: result.error });
      return false;
    }
    saved.current = sent;
    setStatus(
      latest.current.values === sent
        ? { state: "saved", at: result.at.slice(-5), how: auto ? "已自动保存" : "已存为草稿" }
        : { state: "changed" },
    );
    return true;
  };
  const save = async (auto: boolean): Promise<boolean> => {
    await running.current;
    // 前面那一次已经把最新的存好了，或者等的时候点了发布
    if (auto && (latest.current.values === saved.current || latest.current.paused)) return true;
    running.current ??= store(auto).finally(() => {
      running.current = null;
    });
    return running.current;
  };

  useEffect(() => {
    if (values === saved.current || paused) return;
    // 正在存的那一次存完，会自己换成“有修改未保存”
    setStatus((now) => (now.state === "saving" ? now : { state: "changed" }));
    const timer = setTimeout(() => void save(true), PAUSE);
    return () => clearTimeout(timer);
    // save 每次都新建一个，它只读 ref，不用跟着重来
  }, [values, paused]);

  const failed = status.state === "failed";
  useEffect(() => {
    if (!failed || paused) return;
    const again = () => void save(false);
    addEventListener("online", again);
    return () => removeEventListener("online", again);
  }, [failed, paused]);

  return {
    text: textOf(status),
    /** 上一次没有存上 */
    failed,
    /** 有没有还没存的修改 */
    unsaved: status.state !== "saved",
    /** 马上存。成功返回 true */
    save: () => save(false),
    /** 等手上的都存完，免得草稿比发布的晚到 */
    settle: async () => {
      while (running.current) await running.current;
    },
  };
}
