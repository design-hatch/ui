import { CONTENTS } from "../../samples/content";
import { NEWEST, viewsOf, WITH_MINE, WITH_REPORTS } from "../../samples/content-sets";
import { ContentList } from "../content-list";
import { NO_FILTER } from "../content-filter";
import type { Screens } from "../names";
import { inFrame } from "./in-frame";
import { COMMON } from "./lists";

const DEPARTMENTS = ["产品部", "运营部", "市场部", "采购部", "财务部"];

export const FILTERS = {
  筛选_基础: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={CONTENTS}
        opened="status"
        initial={{
          filter: {
            ...NO_FILTER,
            rules: [
              { id: "1", field: "status", operator: "in", value: ["启用", "停用"] },
              {
                id: "2",
                field: "updated",
                operator: "between",
                value: { from: "2026-11-24", to: "2026-12-23" },
              },
            ],
          },
        }}
      />,
    ),
  筛选_高级: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={WITH_REPORTS}
        opened="more"
        initial={{
          filter: {
            ...NO_FILTER,
            rules: [
              { id: "1", field: "department", operator: "in", value: DEPARTMENTS },
              { id: "2", field: "created", operator: "before", value: "2026-12-23" },
              { id: "3", field: "name", operator: "contains", value: "报表" },
            ],
          },
        }}
      />,
    ),
  // 视图里存的是按更新时间倒着排，打开时已经改成不排序，所以有圆点
  筛选_保存的视图: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={WITH_MINE}
        views={viewsOf(NEWEST)}
        initial={{ view: "mine", sort: undefined }}
      />,
    ),
} satisfies Screens;
