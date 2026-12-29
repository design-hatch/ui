import type { Activity } from "../layouts/activity-detail";
import type { Banner, Post } from "../layouts/home";
import type { SignUpForm } from "../layouts/sign-up";
import { CupSodaIcon, FootprintsIcon, ShirtIcon } from "../sample-icons";

// 几类布局共用的示例内容。页面不引用，由登记文件、示例应用和路由传进去。
// 示例内容照抄设计稿。照片从 workspace 的 platforms/mobile/assets/photos/ 原样复制，用到哪张复制哪张

/** 设计稿里的“今天”，2026年12月23日 周三。固定不变，画面才能和设计稿逐项对照 */
export const TODAY = new Date(2026, 11, 23);

export const BANNERS: readonly Banner[] = [
  { image: require("../../assets/photos/river-morning.jpg"), label: "周末徒步：滨江到青山" },
  { image: require("../../assets/photos/winter-market.jpg"), label: "江边的冬日市集" },
  { image: require("../../assets/photos/weekend-market.jpg"), label: "周末市集" },
  { image: require("../../assets/photos/home-desk.jpg"), label: "在家办公的一张桌子" },
];

export const POSTS: readonly Post[] = [
  {
    image: require("../../assets/photos/hill-trail.jpg"),
    title: "周末徒步路线",
    description: "从滨江公园走到青山，全程 8 公里，路面平整，第一次参加徒步也走得下来。",
    tag: "文章",
    meta: "2 小时前",
  },
  {
    image: require("../../assets/photos/window-flowers.jpg"),
    title: "冬天的窗台植物",
    description: "六种耐寒又好养的绿植，朝北的窗台也能活。",
    tag: "图集",
    meta: "昨天",
  },
  {
    image: require("../../assets/photos/baked-bread.jpg"),
    title: "一小时学会烤面包",
    description: "材料都能在超市买到，不用厨师机。",
    tag: "课程",
    meta: "12月21日",
  },
  {
    image: require("../../assets/photos/old-town.jpg"),
    title: "老城区散步地图",
    description: "五条不用爬坡的路线，标了休息的地方和洗手间。",
    tag: "地点",
    meta: "12月20日",
  },
  {
    image: require("../../assets/photos/pour-over-coffee.jpg"),
    title: "手冲咖啡入门",
    description: "从选豆到冲泡，一次讲清水温、研磨和时间。",
    tag: "文章",
    meta: "12月18日",
  },
  {
    image: require("../../assets/photos/jar-lamp.jpg"),
    title: "旧物改造小课堂",
    description: "把玻璃罐变成一盏夜灯，半小时就能做完。",
    tag: "课程",
    meta: "12月15日",
  },
  {
    image: require("../../assets/photos/winter-market.jpg"),
    title: "江边的冬日市集",
    description: "周末上午九点到下午五点，有热饮和手作摊位。",
    tag: "活动",
    meta: "12月12日",
  },
];

/** 往下接着加载的一页。设计稿没画，内容取自别的几屏 */
export const OLDER_POSTS: readonly Post[] = [
  {
    image: require("../../assets/photos/hiking-gear.jpg"),
    title: "第一次徒步带什么",
    description: "一张清单，照着装包就行。",
    tag: "文章",
    meta: "12月9日",
  },
  {
    image: require("../../assets/photos/riverside.jpg"),
    title: "滨江步道",
    description: "4.8 分，全天开放，从滨江公园走过去 25 分钟。",
    tag: "地点",
    meta: "12月7日",
  },
  {
    image: require("../../assets/photos/coffee-pastry.jpg"),
    title: "周末早餐",
    description: "十九张照片，都是在家就能做的搭配。",
    tag: "图集",
    meta: "12月5日",
  },
];

export const ACTIVITY: Activity = {
  image: require("../../assets/photos/river-morning.jpg"),
  title: "周末徒步：滨江到青山",
  tags: [
    { label: "户外", tone: "brand" },
    { label: "免费", tone: "success" },
  ],
  price: "免费",
  day: new Date(2026, 11, 26),
  time: "08:30",
  duration: "大约 3 小时，下大雨会改期",
  place: "滨江公园东门",
  distance: "离你 1.2 公里，步行 16 分钟",
  people: 8,
  friends: "小林、阿月",
  seats: 4,
  intro:
    "沿着江边慢慢走到青山脚下，全程 8 公里，路面平坦，第一次参加徒步也走得下来。中途有两处休息点，可以随时离队。",
  bring: [
    { icon: FootprintsIcon, text: "一双合脚、防滑的鞋" },
    { icon: CupSodaIcon, text: "一瓶水和一点干粮" },
    { icon: ShirtIcon, text: "一件薄外套，江边风大" },
  ],
  related: [
    {
      image: require("../../assets/photos/evening-run.jpg"),
      title: "城市夜跑 5 公里",
      tag: "运动",
      description: "体育馆西门，步行 12 分钟",
      meta: "12月26日 19:30",
    },
    {
      image: require("../../assets/photos/winter-market.jpg"),
      title: "江边的冬日市集",
      tag: "市集",
      description: "滨江公园南门，步行 6 分钟",
      meta: "12月26日 09:00",
    },
  ],
};

/** 还没动过的报名表：日期先停在活动那天，姓名取自个人资料 */
export const NEW_FORM: SignUpForm = {
  date: ACTIVITY.day,
  name: "张三",
  phone: "",
  experience: "",
  emergency: "",
};
