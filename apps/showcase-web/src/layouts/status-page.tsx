import type { ReactNode } from "react";
import { PageState, type PageStateProps } from "@/components/ui/page-state";
import type { SiteFooterProps } from "@/components/ui/site-footer";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { SimplePage } from "./simple-page";
import { SitePage } from "./site-page";

type Frame = {
  header?: Partial<SiteHeaderProps>;
  /** 用只有一行的精简页脚 */
  footer: SiteFooterProps;
};

/** 异常 · 整页没有正常内容：顶部导航还在，正中间说清是什么情况、可以去哪里。空状态直接用它 */
export const StatusPage = ({ header, footer, ...state }: Frame & PageStateProps) => (
  <SitePage header={header} footer={footer} fill>
    <Middle>
      <PageState {...state} />
    </Middle>
  </SitePage>
);

/** 比正中间高一点，看起来才居中 */
const Middle = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-1 flex-col justify-center px-4 py-10 ui-tablet:px-8 ui-tablet:pb-20">
    {children}
  </div>
);

/** 异常 · 页面不存在 */
export const NotFound = ({
  homeHref,
  contactHref,
  ...rest
}: Frame & { illustration: ReactNode; homeHref: string; contactHref: string }) => (
  <StatusPage
    {...rest}
    type="notfound"
    title="这个页面不存在"
    description="链接可能已经失效，或者地址输错了。"
    primary={{ label: "回到首页", href: homeHref }}
    secondary={{ label: "联系我们", href: contactHref }}
  />
);

/** 异常 · 没有权限 */
export const NoAccess = ({
  signInHref,
  homeHref,
  ...rest
}: Frame & { illustration: ReactNode; signInHref: string; homeHref: string }) => (
  <StatusPage
    {...rest}
    type="denied"
    title="没有查看权限"
    description="页面只对受邀的人开放，请联系分享的人。"
    primary={{ label: "换个账号登录", href: signInHref }}
    secondary={{ label: "回到首页", href: homeHref }}
  />
);

/** 异常 · 维护中：导航里的页面都打不开，只留标志 */
export const Maintenance = ({
  illustration,
  until,
  progressHref,
}: {
  illustration: ReactNode;
  /** 几点恢复，例如“1:00” */
  until: string;
  /** 看进度的页面，要放在不受维护影响的地方 */
  progressHref: string;
}) => (
  <SimplePage>
    <Middle>
      <PageState
        type="maintenance"
        illustration={illustration}
        title={`正在维护，${until} 恢复`}
        description="暂时不能访问，已保存的内容不受影响。"
        primary={{ label: "查看进度", href: progressHref }}
      />
    </Middle>
  </SimplePage>
);
