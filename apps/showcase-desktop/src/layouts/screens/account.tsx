import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { fakeRequest } from "../../samples/fake-request";
import { ME } from "../../samples/people";
import type { Screens } from "../names";
import { SignIn, type SignInProps } from "../sign-in";
import { useKept } from "../use-kept";
import { WaitingBrowser } from "../waiting-browser";
import { InSmallWindow } from "./in-small-window";
import { notYet } from "./in-window";
import { useGo } from "./use-go";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** 从登录去浏览器时写着的邮箱，取消回来时填回去 */
    signInEmail?: string;
  }
}

/** 示例里的密码不对，别的都能登录 */
const WRONG = "0123456789";
const reasonOf = (left: number) =>
  left > 0 ? `邮箱或密码不对，还可以再试 ${left} 次` : "试的次数太多了，请 15 分钟后再试";

/** left 是还能再试几次 */
function SignInWindow({ left: first = 5, ...page }: { left?: number } & Partial<SignInProps>) {
  const go = useGo();
  const { signInEmail } = useLocation().state;
  const [left, setLeft] = useKept("left", first);
  return (
    <InSmallWindow>
      <SignIn
        initialForm={{ email: signInEmail ?? "" }}
        onSubmit={async ({ password }) => {
          const offline = await fakeRequest();
          if (offline) throw new Error(offline);
          if (password === WRONG || left === 0) {
            const next = Math.max(0, left - 1);
            setLeft(next);
            return reasonOf(next);
          }
          go("主窗口_双栏");
        }}
        onBrowser={(email) => go("账号_等待浏览器", { signInEmail: email })}
        onForgot={notYet}
        onRegister={notYet}
        {...page}
      />
    </InSmallWindow>
  );
}

function WaitingWindow() {
  const go = useGo();
  const { signInEmail } = useLocation().state;
  /** 浏览器打开过几次。从目录直接进来的没有打开，一直等着，看得到这一屏 */
  const [opened, setOpened] = useState(signInEmail === undefined ? 0 : 1);
  const latest = useRef(go);
  useEffect(() => {
    latest.current = go;
  });
  // 假装在浏览器里登录好了
  useEffect(() => {
    if (!opened) return;
    const timer = setTimeout(() => latest.current("主窗口_双栏"), 5000);
    return () => clearTimeout(timer);
  }, [opened]);
  return (
    <InSmallWindow>
      <WaitingBrowser
        onReopen={() => {
          setOpened(opened + 1);
          toast.text("浏览器已经重新打开");
        }}
        onCancel={() => go("账号_登录", { signInEmail })}
      />
    </InSmallWindow>
  );
}

// 登记账号_登录、账号_密码错误、账号_等待浏览器
export default {
  账号_登录: () => <SignInWindow />,
  账号_密码错误: () => (
    <SignInWindow
      left={4}
      initialForm={{ email: ME.email, password: WRONG }}
      initialFailure={reasonOf(4)}
    />
  ),
  账号_等待浏览器: WaitingWindow,
} satisfies Screens;
