import { type Activity, type ActivityFilter, NO_FILTER } from "../layouts/activities";

export const ACTIVITIES: readonly Activity[] = [
  {
    image: require("../../assets/photos/winter-market.jpg"),
    title: "江边的冬日市集",
    description: "滨江公园南门，步行 6 分钟",
    tag: "免费",
    meta: "12月26日 09:00",
  },
  {
    image: require("../../assets/photos/pottery-wheel.jpg"),
    title: "亲子陶艺体验",
    description: "社区活动中心，步行 9 分钟",
    tag: "名额少",
    meta: "12月26日 14:00",
  },
  {
    image: require("../../assets/photos/evening-run.jpg"),
    title: "城市夜跑 5 公里",
    description: "体育馆西门，步行 12 分钟",
    tag: "免费",
    meta: "12月26日 19:30",
  },
  {
    image: require("../../assets/photos/old-town.jpg"),
    title: "老城区散步",
    description: "老街路口集合，步行 15 分钟",
    tag: "免费",
    meta: "12月27日 15:00",
  },
];

/** 设计稿里已经选好的条件 */
export const SAMPLE_FILTER: ActivityFilter = { ...NO_FILTER, date: "本周末", kinds: ["户外"] };
