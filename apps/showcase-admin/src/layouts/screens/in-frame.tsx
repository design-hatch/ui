import type { ReactNode } from "react";
import { renderLink } from "../../render-link";
import { ACCOUNT, ORGS } from "../../samples/account";
import { MENU } from "../../samples/menu";
import { AdminFrame, type AdminFrameProps } from "../admin-frame";
import { useGo } from "./use-go";

type Options = Partial<Omit<AdminFrameProps, "children">>;

/** 把一页放进后台的框架里。current 是菜单里的 key，不传时停在“全部内容”，哪一项都不是就传空字符串 */
export const inFrame = (page: ReactNode, options: Options = {}) => (
  <Framed {...options}>{page}</Framed>
);

function Framed({
  current = "all",
  crumbs = [{ label: "内容" }, { label: "全部内容" }],
  children,
  ...others
}: Options & { children: ReactNode }) {
  const go = useGo();
  return (
    <AdminFrame
      menu={MENU}
      current={current}
      crumbs={crumbs}
      orgs={ORGS}
      account={ACCOUNT}
      onSwitchOrg={() => go("账号_选择组织")}
      onSignOut={() => go("账号_登录")}
      renderLink={renderLink}
      {...others}
    >
      {children}
    </AdminFrame>
  );
}
