import type { Content } from "../layouts/content";
import { type ContentFilter, matches, NO_FILTER } from "../layouts/content-filter";
import { CONTENTS } from "./content";

// 手机上的列表和筛选用的内容

/** 画板上已经选好的两个条件 */
export const PHONE_FILTER: ContentFilter = {
  ...NO_FILTER,
  rules: [
    { id: "1", field: "status", operator: "in", value: ["启用", "进行中"] },
    { id: "2", field: "department", operator: "in", value: ["产品部"] },
  ],
};

/** 画板上一共筛出 86 条 */
const FOUND = 86;
/** 画板上看得到的 5 条，都写着产品部，和别的画板对不上，照这一屏的写 */
const SHOWN = ["季度经营报表", "新人入职手册", "秋季活动方案", "年会物料清单", "门店巡检记录"].map(
  (name) => CONTENTS.find((item) => item.name === name)?.id,
);

const isShown = ({ id }: Content) => SHOWN.includes(id);
/** 产品部的原来不止这么多，多出来的改成另外两种状态：再选上它们时，条数会跟着变 */
const EXTRA: readonly string[] = CONTENTS.filter(
  (item) => !isShown(item) && matches(item, PHONE_FILTER),
)
  .slice(FOUND - SHOWN.length)
  .map(({ id }) => id);
export const PHONE_CONTENTS: readonly Content[] = CONTENTS.map((item) =>
  isShown(item)
    ? { ...item, department: "产品部" }
    : EXTRA.includes(item.id)
      ? { ...item, status: EXTRA.indexOf(item.id) % 3 ? "停用" : "待处理" }
      : item,
);
