import { useNavigation, useRouter } from "expo-router";
import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import type { ImageSourcePropType } from "react-native";
import { toast } from "@ui/mobile-soft/toast";
import { createChoice } from "../choice";
import { signThread, type Thread } from "../layouts/comments";
import type { Profile } from "../layouts/edit-profile";
import type { Favorite } from "../layouts/favorites";
import type { NotificationSettings } from "../layouts/settings-notifications";
import { THREAD } from "../samples/comments";
import { FAVORITES, OLDER_FAVORITES } from "../samples/favorites";
import { RECENT } from "../samples/search";
import { useNetwork } from "./network";

/** 从哪开始，在入口页选 */
export const STARTS = { first: "首次打开", guest: "未登录", member: "已登录" } as const;
export type StartName = keyof typeof STARTS;

const choice = createChoice<StartName>("member");
export const useStartChoice = choice.use;
export const setStartChoice = choice.set;

/** 登录后才有的内容 */
export type Account = {
  /** 0 是示例账号，注册一次加一 */
  id: number;
  profile: Profile;
  avatar?: ImageSourcePropType;
  saved: readonly Favorite[];
  /** 报了哪天的名 */
  joinedOn?: Date;
  /** 绑定了微信 */
  wechat: boolean;
};

const SAMPLE: Account = {
  id: 0,
  profile: {
    nickname: "张三",
    bio: "周末常去爬山，也喜欢拍照",
    birthday: { month: 5, day: 12 },
    region: ["zhejiang", "hangzhou"],
  },
  // 第一条讲的就是徒步活动，点开也是它。不先收藏，留给人自己去点
  saved: [...FAVORITES.slice(1), ...OLDER_FAVORITES],
  wechat: true,
};

/** 刚注册的账号，什么都还没有 */
const newAccount = (id: number): Account => ({
  id,
  profile: { nickname: "新朋友", bio: "" },
  saved: [],
  wechat: false,
});

type Settings = { notifications: NotificationSettings; cache: string };

type Session = {
  signedIn: boolean;
  /** 最近登录的账号。没登录时也在，重新登录就能看到原来的内容；页面上显示之前先看 signedIn */
  account: Account;
  update: (patch: (now: Account) => Partial<Account>) => void;
  /** 要登录才能做的事：登录了马上做；没登录先去登录，登录完接着做 */
  need: (then?: (account: Account) => void) => void;
  /** 登录成功。返回登录前要做的那件事，离开登录页以后再调用 */
  signIn: (registered: boolean) => () => void;
  /** 退出登录。forget 是账号注销了，内容都不留 */
  signOut: (forget?: boolean) => void;
  settings: Settings;
  setSettings: (patch: (now: Settings) => Partial<Settings>) => void;
  /** 最近搜过的词 */
  recent: readonly string[];
  setRecent: (update: (now: readonly string[]) => readonly string[]) => void;
  /** 徒步活动的评论 */
  thread: Thread;
  setThread: (update: (now: Thread) => Thread) => void;
};

const SessionContext = createContext<Session | undefined>(undefined);

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("外面要有 SessionProvider");
  return session;
}

/** 示例应用里，几页之间共用的内容。退回入口页就清空 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const start = useStartChoice();
  const [signedIn, setSignedIn] = useState(start === "member");
  const [account, setAccount] = useState(SAMPLE);
  const [settings, setSettings] = useState<Settings>({
    notifications: { enabled: true, activities: true, messages: true, weekly: false },
    cache: "128 MB",
  });
  const [recent, setRecent] = useState(RECENT);
  const [thread, setThread] = useState(THREAD);
  /** 登录完接着做的事 */
  const next = useRef<(account: Account) => void>(undefined);

  return (
    <SessionContext
      value={{
        signedIn,
        account,
        update: (patch) => setAccount((now) => ({ ...now, ...patch(now) })),
        need: (then) => {
          if (signedIn) return then?.(account);
          next.current = then;
          router.push("/sample/login");
        },
        signIn: (registered) => {
          const entered = registered ? newAccount(account.id + 1) : account;
          if (registered) setThread((now) => signThread(now, account.profile.nickname));
          setAccount(entered);
          setSignedIn(true);
          const then = next.current;
          next.current = undefined;
          return () => then?.(entered);
        },
        signOut: (forget = false) => {
          setSignedIn(false);
          if (!forget) return;
          setAccount(newAccount(account.id + 1));
          setThread((now) => signThread(now, "已注销用户"));
        },
        settings,
        setSettings: (patch) => setSettings((now) => ({ ...now, ...patch(now) })),
        recent,
        setRecent,
        thread,
        setThread,
      }}
    >
      {children}
    </SessionContext>
  );
}

/** 登录那几页用：登录成功，关掉整个登录流程，接着做登录前点的那件事 */
export function useFinishLogin() {
  const navigation = useNavigation();
  const { signIn } = useSession();
  return (registered = false) => {
    const resume = signIn(registered);
    // 登录有自己的一层导航，关掉的是这一层，不管里面走到了第几页
    navigation.getParent()?.goBack();
    resume();
  };
}

/** 收藏和取消收藏：图标马上变，没存上再变回去 */
export function useSaved() {
  const { signedIn, account, update, need } = useSession();
  const { request } = useNetwork();
  const isSaved = (title: string) => signedIn && account.saved.some((item) => item.title === title);

  const toggle = (item: Pick<Favorite, "image" | "title" | "description">) => {
    const adding = !isSaved(item.title);
    need(async ({ saved: before }) => {
      const others = before.filter(({ title }) => title !== item.title);
      // 登录以后才知道，这个账号早就收藏过
      if (adding && others.length < before.length) return toast.text("已经收藏过了");
      const { image, title, description } = item;
      const added = { image, title, description, meta: "刚刚收藏" };
      update(() => ({ saved: adding ? [added, ...others] : others }));
      try {
        await request(`save-${title}`, 500);
        toast.success(adding ? "已收藏" : "已取消收藏");
      } catch {
        // 只退回这一条，等的时候又收藏了别的不受影响
        update(({ saved }) => ({
          saved: adding
            ? saved.filter((one) => one.title !== title)
            : [
                ...saved.filter((one) => !before.includes(one)),
                ...before.filter((one) => one.title === title || saved.includes(one)),
              ],
        }));
        toast.error(adding ? "没有收藏成功，请重试" : "没有取消成功，请重试");
      }
    });
  };
  return { isSaved, toggle };
}
