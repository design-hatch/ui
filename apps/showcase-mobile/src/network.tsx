import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { createChoice } from "./choice";
import { wait } from "./layouts/sample-load";

/** 示例应用的网络情形，在入口页选 */
export const NETWORKS = {
  normal: "正常",
  slow: "慢",
  offline: "断网",
  error: "出错",
} as const;
export type NetworkName = keyof typeof NETWORKS;

const choice = createChoice<NetworkName>("normal");
export const useNetworkChoice = choice.use;
export const setNetworkChoice = choice.set;

/** 慢的时候，每件事要等这么多倍 */
const SLOW = 5;
/** 断网时，同一件事做到第几次就连上：打开时一次，重试两次 */
const CONNECT_AT = 3;

type Network = {
  /** 还断着网 */
  offline: boolean;
  /** 假装去服务器做一件事，没做成就抛出错误。name 区分是哪一件，time 是平时要等多久 */
  request: (name: string, time?: number) => Promise<void>;
  /** 已经拿到过的内容 */
  loaded: Set<string>;
};

const NetworkContext = createContext<Network | undefined>(undefined);

export function useNetwork() {
  const network = useContext(NetworkContext);
  if (!network) throw new Error("外面要有 NetworkProvider");
  return network;
}

/** 示例应用里的请求都走这里，照入口页选的网络情形来。退回入口页就重新开始 */
export function NetworkProvider({ children }: { children: ReactNode }) {
  const kind = useNetworkChoice();
  const [offline, setOffline] = useState(kind === "offline");
  // 等的这一会儿可能已经在别处连上了，另外记一份最新的
  const cut = useRef(offline);
  const [tries] = useState(() => new Map<string, number>());
  const [loaded] = useState(() => new Set<string>());

  const request = async (name: string, time = 800) => {
    const tried = (tries.get(name) ?? 0) + 1;
    tries.set(name, tried);
    if (cut.current) {
      await wait(600);
      if (cut.current && tried < CONNECT_AT) throw new Error("没有网络");
      cut.current = false;
      setOffline(false);
      return;
    }
    await wait(kind === "slow" ? time * SLOW : time);
    if (kind === "error" && tried === 1) throw new Error("服务出错");
  };
  return <NetworkContext value={{ offline, request, loaded }}>{children}</NetworkContext>;
}

/** 打开一页时去拿内容。拿到过的再打开马上显示；在别处连上网以后，没拿到的自己再拿一次 */
export function useLoad(name: string) {
  const { offline, request, loaded } = useNetwork();
  const [status, setStatus] = useState<"loading" | "done" | "failed">(() =>
    loaded.has(name) ? "done" : "loading",
  );
  /** 返回拿到没有 */
  const load = async () => {
    try {
      await request(name);
    } catch {
      setStatus("failed");
      return false;
    }
    loaded.add(name);
    setStatus("done");
    return true;
  };
  const start = useEffectEvent(() => {
    if (status !== "done") void load();
  });
  useEffect(() => start(), [offline]);
  return { status, offline, load };
}
