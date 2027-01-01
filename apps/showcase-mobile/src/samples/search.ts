import type { SearchResult, SearchResults } from "../layouts/search";

export const RECENT: readonly string[] = ["徒步路线", "烤面包", "手冲咖啡"];

export const POPULAR: readonly string[] = [
  "周末去哪儿",
  "家常菜",
  "亲子活动",
  "养花新手",
  "江边市集",
  "旧物改造",
];

const HIKING = ["徒步路线", "徒步鞋怎么选", "徒步新手准备", "徒步小队", "徒步地图"];

/** 输入时的建议：示例只认识这几个词 */
export const suggestSample = (keyword: string) =>
  [...new Set([...HIKING, ...RECENT, ...POPULAR])].filter((word) => word.includes(keyword));

/** words 是标题里没有、但也能搜到它的词 */
const SAMPLES: readonly (SearchResult & { words: readonly string[] })[] = [
  {
    image: require("../../assets/photos/hill-trail.jpg"),
    title: "周末徒步路线",
    tag: "文章",
    description: "全程 8 公里，适合新手。",
    meta: "2 小时前",
    words: HIKING,
  },
  {
    image: require("../../assets/photos/river-morning.jpg"),
    title: "周末徒步：滨江到青山",
    tag: "活动",
    description: "滨江公园东门集合，还剩 4 个名额",
    meta: "12月26日 08:30",
    words: [...HIKING, "周末去哪儿"],
  },
  {
    image: require("../../assets/photos/riverside.jpg"),
    title: "滨江步道",
    tag: "地点",
    description: "4.8 分，步行 25 分钟",
    meta: "全天开放",
    words: [...HIKING, "周末去哪儿"],
  },
  {
    image: require("../../assets/photos/hiking-gear.jpg"),
    title: "第一次徒步带什么",
    tag: "文章",
    description: "一张清单，照着装包就行。",
    meta: "12月19日",
    words: HIKING,
  },
  {
    image: require("../../assets/photos/baked-bread.jpg"),
    title: "一小时学会烤面包",
    tag: "文章",
    description: "材料都能在超市买到，不用厨师机。",
    meta: "12月21日",
    words: ["家常菜"],
  },
  {
    image: require("../../assets/photos/pour-over-coffee.jpg"),
    title: "手冲咖啡入门",
    tag: "文章",
    description: "从选豆到冲泡，一次讲清。",
    meta: "12月18日",
    words: [],
  },
  {
    image: require("../../assets/photos/winter-market.jpg"),
    title: "江边的冬日市集",
    tag: "活动",
    description: "滨江公园南门，步行 6 分钟",
    meta: "12月26日 09:00",
    words: ["江边市集", "周末去哪儿"],
  },
  {
    image: require("../../assets/photos/pottery-wheel.jpg"),
    title: "亲子陶艺体验",
    tag: "活动",
    description: "社区活动中心，步行 9 分钟",
    meta: "12月26日 14:00",
    words: ["亲子活动"],
  },
  {
    image: require("../../assets/photos/window-flowers.jpg"),
    title: "冬天的窗台植物",
    tag: "文章",
    description: "六种耐寒又好养的绿植。",
    meta: "昨天",
    words: ["养花新手"],
  },
  {
    image: require("../../assets/photos/jar-lamp.jpg"),
    title: "旧物改造小课堂",
    tag: "文章",
    description: "把玻璃罐变成一盏夜灯。",
    meta: "12月15日",
    words: [],
  },
];

/** 在示例里查。搜“徒步”的数量照抄设计稿，其余的有几条是几条 */
export function searchSample(keyword: string): SearchResults {
  const items = SAMPLES.filter(
    ({ title, words }) => title.includes(keyword) || words.some((word) => word.includes(keyword)),
  );
  const of = (tag: string) => items.filter((item) => item.tag === tag);
  const many = keyword === "徒步";
  return {
    all: { total: many ? 24 : items.length, items },
    article: { total: many ? 15 : of("文章").length, items: of("文章") },
    place: { total: many ? 4 : of("地点").length, items: of("地点") },
  };
}
