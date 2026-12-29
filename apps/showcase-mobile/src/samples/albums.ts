import type { Album } from "../layouts/albums";

export const ALBUMS: readonly Album[] = [
  { image: require("../../assets/photos/riverside.jpg"), title: "江边散步", count: 48 },
  { image: require("../../assets/photos/vegetable-market.jpg"), title: "逛菜市场", count: 26 },
  { image: require("../../assets/photos/rainy-street.jpg"), title: "雨后的街", count: 35 },
  { image: require("../../assets/photos/friends-back.jpg"), title: "毕业旅行", count: 112 },
  { image: require("../../assets/photos/fallen-leaves.jpg"), title: "秋天的落叶", count: 64 },
  { image: require("../../assets/photos/coffee-pastry.jpg"), title: "周末早餐", count: 19 },
  { image: require("../../assets/photos/window-flowers.jpg"), title: "窗台的花", count: 22 },
  { image: require("../../assets/photos/city-night.jpg"), title: "城市夜景", count: 41 },
];
