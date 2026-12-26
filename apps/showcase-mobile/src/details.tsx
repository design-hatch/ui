import { useRouter } from "expo-router";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
} from "react";
import type { SampleTab } from "./layouts/tabs";
import { useTwoPanes } from "./two-pane";

/** 从列表里点开的那一条。name 和 app/sample/ 里的文件同名，窄屏上打开的就是那个路由 */
export type Detail =
  { name: "activity"; params?: undefined } | { name: "chat"; params: { person: string } };

/** 每个标签右边那一栏开着哪一条。只在并排时用，窄屏上看路由 */
type Opened = Partial<Record<SampleTab, Detail>>;

/** 详情里要留住的：滚到哪里，写了一半的字 */
type Note = { position: RefObject<number>; draft: string };

type Details = {
  /** 列表和详情并排 */
  two: boolean;
  /** 刚变宽或变窄，详情正在换地方，不要换页的动画 */
  moving: boolean;
  opened: Opened;
  setOpened: (update: (before: Opened) => Opened) => void;
  noteOf: (detail: Detail) => Note;
};

const DetailsContext = createContext<Details | undefined>(undefined);

export function useDetails() {
  const details = useContext(DetailsContext);
  if (!details) throw new Error("外面要有 DetailsProvider");
  return details;
}

const keyOf = ({ name, params }: Detail) => `${name}/${params?.person ?? ""}`;

/** 走流程时点开的详情：窄屏上是单独的一屏，宽屏上在右边一栏。退回目录就清空 */
export function DetailsProvider({ children }: { children: ReactNode }) {
  const two = useTwoPanes();
  const [opened, setOpened] = useState<Opened>({});
  const [settled, setSettled] = useState(two);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(two), 500);
    return () => clearTimeout(timer);
  }, [two]);

  const [notes] = useState(() => new Map<string, Note>());
  const noteOf = (detail: Detail) => {
    const note = notes.get(keyOf(detail)) ?? { position: { current: 0 }, draft: "" };
    notes.set(keyOf(detail), note);
    return note;
  };
  return (
    <DetailsContext value={{ two, moving: two !== settled, opened, setOpened, noteOf }}>
      {children}
    </DetailsContext>
  );
}

/** 从列表里点开一条。每次都从头看，写了一半的字还在 */
export function useOpenDetail(tab: SampleTab) {
  const router = useRouter();
  const { two, opened, setOpened, noteOf } = useDetails();
  return (detail: Detail) => {
    const current = opened[tab];
    if (current && keyOf(current) === keyOf(detail)) return;
    noteOf(detail).position.current = 0;
    if (two) setOpened((before) => ({ ...before, [tab]: detail }));
    else if (detail.name === "chat")
      router.push({ pathname: "/sample/chat", params: detail.params });
    else router.push("/sample/activity");
  };
}

/** 导航库记的一屏 */
type Route = { key: string; name: string; params?: object };

/** 是详情就取出来，不是详情的返回 undefined */
function toDetail({ name, params }: Route): Detail | undefined {
  if (name === "activity") return { name };
  if (name === "chat") return { name, params: params as { person: string } };
  return undefined;
}

/** 变宽时把详情从路由里挪到右边一栏，变窄时挪回去。盖在详情上面的页面不动，例如报名 */
export function useMoveDetails({
  tab,
  routes,
  reset,
}: {
  /** 正在看哪个标签 */
  tab: SampleTab;
  /** 现在打开的几屏，从下到上，第一屏是标签页 */
  routes: readonly Route[];
  reset: (routes: Route[]) => void;
}) {
  const { two, opened, setOpened } = useDetails();
  const move = useEffectEvent(() => {
    const detail = two ? routes.map(toDetail).find(Boolean) : opened[tab];
    if (two && detail) {
      setOpened((before) => ({ ...before, [tab]: detail }));
      reset(routes.filter((route) => !toDetail(route)));
    }
    if (!two && Object.keys(opened).length > 0) {
      setOpened(() => ({}));
      if (detail)
        reset([...routes.slice(0, 1), { ...detail, key: "moved-detail" }, ...routes.slice(1)]);
    }
  });
  // 从链接直接打开详情时也要挪，所以也看路由
  useEffect(() => move(), [two, routes]);
}
