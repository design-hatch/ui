import type { Discovery, DiscoverTab } from "../layouts/discover";

/** 设计稿只画了“推荐”，另外两页的内容取自“状态_断网 · 有内容”和“详情_资料页” */
export const DISCOVERIES: Record<DiscoverTab, readonly Discovery[]> = {
  recommended: [
    {
      image: require("../../assets/photos/window-flowers.jpg"),
      title: "窗台上的小花园",
      description: "旧玻璃瓶插几枝野花，就很好看。",
      meta: "3 小时前",
    },
    {
      image: require("../../assets/photos/coffee-pastry.jpg"),
      title: "一个人的周末早餐",
      description: "一杯咖啡一块派，慢慢吃。",
      meta: "5 小时前",
    },
    {
      image: require("../../assets/photos/old-bookstore.jpg"),
      title: "雨天也能去的地方",
      description: "三家旧书店，都在地铁口旁边。",
      meta: "昨天",
    },
  ],
  nearby: [
    {
      image: require("../../assets/photos/winter-market.jpg"),
      title: "江边的冬日市集",
      description: "滨江公园南门，步行 6 分钟",
      meta: "12月26日 09:00",
    },
    {
      image: require("../../assets/photos/pottery-wheel.jpg"),
      title: "亲子陶艺体验",
      description: "社区活动中心，步行 9 分钟",
      meta: "12月26日 14:00",
    },
  ],
  following: [
    {
      image: require("../../assets/photos/riverside.jpg"),
      title: "江边走了一整天",
      description: "冷是冷，风景真好。",
      meta: "昨天 18:20",
    },
  ],
};
