import { type ReactNode, useState } from "react";
import { renderLink } from "../../render-link";
import { ACCOUNT, ORGS } from "../../samples/account";
import { MENU } from "../../samples/menu";
import { AdminFrame, type AdminFrameProps } from "../admin-frame";
import { MessageBell } from "../message-bell";
import { currentOrg, rememberOrg } from "./current-org";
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
  const [org, setOrg] = useState(currentOrg);
  return (
    <AdminFrame
      menu={MENU}
      phoneMenu={MENU}
      current={current}
      crumbs={crumbs}
      orgs={ORGS}
      org={org}
      onOrgChange={(id) => {
        rememberOrg(id);
        setOrg(id);
      }}
      account={ACCOUNT}
      bell={<MessageBell />}
      onMessages={() => go("消息中心_消息页")}
      onProfile={() => go("系统_个人设置")}
      onSwitchOrg={() => go("账号_选择组织")}
      onSignOut={() => go("账号_登录")}
      renderLink={renderLink}
      {...others}
    >
      {children}
    </AdminFrame>
  );
}
