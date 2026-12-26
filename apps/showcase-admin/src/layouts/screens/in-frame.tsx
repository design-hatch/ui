import type { ComponentProps, ReactNode } from "react";
import { renderLink } from "../../render-link";
import { MENU } from "../../samples/menu";
import { AdminFrame } from "../admin-frame";

type FrameProps = ComponentProps<typeof AdminFrame>;

/** 把一页放进后台的框架里。current 是菜单里的 key，不传时停在“全部内容” */
export const inFrame = (
  page: ReactNode,
  {
    current = "all",
    crumbs = [{ label: "内容" }, { label: "全部内容" }],
    ...others
  }: Partial<Omit<FrameProps, "children">> = {},
) => (
  <AdminFrame menu={MENU} current={current} crumbs={crumbs} renderLink={renderLink} {...others}>
    {page}
  </AdminFrame>
);
