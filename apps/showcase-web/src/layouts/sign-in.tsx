import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { cx } from "@/components/ui/lib";
import { Link } from "@/components/ui/link";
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

/** 账号 · 登录 */
export const SignIn = ({ ways = [], signUpHref, ...form }: SignInProps) => (
  <AccountPage>
    <AccountTitle title="登录" />
    <SignInForm {...form} />
    {ways.length > 0 && (
      <>
        <Divider>或</Divider>
        <Ways
          ways={ways.filter(({ only }) => only !== "desktop")}
          variant="elevated"
          className="ui-tablet:hidden"
        />
        <Ways
          ways={ways.filter(({ only }) => only !== "phone")}
          variant="secondary"
          className="max-ui-tablet:hidden"
        />
      </>
    )}
    <AccountSwitch>
      还没有账号？<Link href={signUpHref}>免费注册</Link>
    </AccountSwitch>
  </AccountPage>
);

/** 手机上放在页面底色上，用白底；平板起放在白色卡片里，用次要。两份只显示一份 */
const Ways = ({
  ways,
  variant,
  className,
}: {
  ways: readonly SignInWay[];
  variant: ButtonVariant;
  className: string;
}) => (
  <div className={cx("flex flex-col gap-3", className)}>
    {ways.map(({ label, icon, href }) => (
      <Button key={label} href={href} icon={icon} variant={variant}>
        {label}
      </Button>
    ))}
  </div>
);
