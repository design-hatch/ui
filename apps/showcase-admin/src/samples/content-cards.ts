import type { Content } from "../layouts/content";
import autumnLawn from "../assets/photos/autumn-lawn.jpg";
import blueNotebook from "../assets/photos/blue-notebook.jpg";
import clothingRack from "../assets/photos/clothing-rack.jpg";
import laptopCharts from "../assets/photos/laptop-charts.jpg";
import partySupplies from "../assets/photos/party-supplies.jpg";
import plantShop from "../assets/photos/plant-shop.jpg";
import trainingRoom from "../assets/photos/training-room.jpg";
import warehouseShelves from "../assets/photos/warehouse-shelves.jpg";
import { CONTENTS } from "./content";

/** 设计稿“列表_卡片”里的 8 张，按先后排：说明和图片 */
const CARDS: Readonly<Record<string, readonly [note: string, cover: string]>> = {
  季度经营报表: ["四个季度的收入、成本和利润。", laptopCharts],
  新人入职手册: ["第一周安排、常用系统和联系人。", blueNotebook],
  秋季活动方案: ["活动目标、预算和分工。", autumnLawn],
  供应商名单: ["合作中的供应商和联系方式。", warehouseShelves],
  年会物料清单: ["物料名称、数量和到货时间。", partySupplies],
  门店巡检记录: ["每周巡检结果和整改情况。", plantShop],
  培训课程表: ["课程、讲师和报名人数。", trainingRoom],
  旧版价格表: ["已由新价格表代替。", clothingRack],
};

const order = Object.keys(CARDS);
const first = order.flatMap((name) => CONTENTS.find((item) => item.name === name) ?? []);

/** 和别的列表是同一批内容，前 8 条换成设计稿的先后，带上说明和图片 */
export const CARD_CONTENTS: readonly Content[] = [
  ...first.map((item) => {
    const [note, cover] = CARDS[item.name] ?? [];
    return { ...item, note, cover };
  }),
  ...CONTENTS.filter((item) => !first.includes(item)).map((item) => ({
    ...item,
    // 后面几轮的名称带着序号，说明和前面一样，没有图
    note: CARDS[item.name.replace(/ \d+$/, "")]?.[0],
    cover: null,
  })),
];
