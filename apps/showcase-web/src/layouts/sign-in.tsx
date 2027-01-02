import type { ReactNode } from "react";
import { Button } from "@ui/web/button";
import { Divider } from "@ui/web/divider";
import { Link } from "@ui/web/link";
import { AccountPage, AccountSwitch, AccountTitle } from "./account-page";
import { SignInForm, type SignInFormProps } from "./sign-in-form";

export type SignInWay = {
  label: string;
  /** 写好的图标，例如 <QrCode /> */
  icon: ReactNode;
  href: string;
  /** 只在一种设备上有用的：手机没法扫自己的屏幕，电脑没有本机号码 */
  only?: "phone" | "desktop";
};

export type SignInProps = SignInFormProps & {
  /** 别的登录方式，没有就不显示 */
  ways?: readonly SignInWay[];
  signUpHref: string;
};

/** 只在一种设备上有用的，在另一种上藏起来 */
const HIDDEN = { phone: "ui-tablet:hidden", desktop: "max-ui-tablet:hidden" };

/** 账号 · 登录 */
export const SignIn = ({ ways = [], signUpHref, ...form }: SignInProps) => (
  <AccountPage>
    <AccountTitle title="登录" />
    <SignInForm {...form} />
    {ways.length > 0 && (
      <>
        <Divider>或</Divider>
        <div className="flex flex-col gap-3">
          {ways.map(({ label, icon, href, only }) => (
            <Button
              key={label}
              href={href}
              icon={icon}
              variant="secondary"
              className={only && HIDDEN[only]}
            >
              {label}
            </Button>
          ))}
        </div>
      </>
    )}
    <AccountSwitch>
      还没有账号？<Link href={signUpHref}>免费注册</Link>
    </AccountSwitch>
  </AccountPage>
);
