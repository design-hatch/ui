import type { ProfilePerson, ProfilePhoto, ProfileUpdate } from "../layouts/profile";

export const PERSON: ProfilePerson = {
  name: "小林",
  bio: "喜欢走路和做饭，周末多半在路上。",
  following: 128,
  followers: 2046,
};

export const UPDATES: readonly ProfileUpdate[] = [
  {
    image: require("../../assets/photos/riverside.jpg"),
    title: "江边走了一整天",
    text: "冷是冷，风景真好。",
    time: "昨天 18:20",
  },
  {
    image: require("../../assets/photos/coffee-pastry.jpg"),
    title: "第一次烤成功的派",
    text: "外面脆，里面还是软的。",
    time: "12月20日",
  },
];

/** 设计稿没画“相册”和“收藏”，照片和内容取自其他页面 */
export const PHOTOS: readonly ProfilePhoto[] = [
  { image: require("../../assets/photos/riverside.jpg"), label: "江边的栏杆" },
  { image: require("../../assets/photos/coffee-pastry.jpg"), label: "咖啡和派" },
  { image: require("../../assets/photos/hill-trail.jpg"), label: "山间小路" },
  { image: require("../../assets/photos/evening-run.jpg"), label: "傍晚的江边" },
  { image: require("../../assets/photos/window-flowers.jpg"), label: "窗台上的花" },
];
