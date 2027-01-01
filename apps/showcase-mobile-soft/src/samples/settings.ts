import { CalendarCheckIcon, MessageIcon, TicketIcon, UserRoundIcon } from "../sample-icons";

/** 头像用的照片，裁剪的也是这一张 */
export const PHOTO = require("../../assets/photos/home-desk.jpg");

export const PHOTO_SIZE = { width: 1344, height: 756 };

export const REGIONS = [
  {
    value: "zhejiang",
    label: "浙江",
    children: [
      { value: "hangzhou", label: "杭州" },
      { value: "ningbo", label: "宁波" },
      { value: "wenzhou", label: "温州" },
    ],
  },
  {
    value: "jiangsu",
    label: "江苏",
    children: [
      { value: "nanjing", label: "南京" },
      { value: "suzhou", label: "苏州" },
      { value: "wuxi", label: "无锡" },
    ],
  },
  { value: "shanghai", label: "上海", children: [{ value: "shanghai", label: "上海" }] },
];

/** 注销账号以后会怎样 */
export const EFFECTS = [
  {
    icon: UserRoundIcon,
    title: "个人资料",
    description: "头像、昵称、手机号和邮箱会删除",
  },
  { icon: CalendarCheckIcon, title: "活动和收藏", description: "报名、收藏和足迹会删除" },
  { icon: TicketIcon, title: "卡券", description: "没用完的会作废，请先用掉" },
  { icon: MessageIcon, title: "评论", description: "内容保留，名字改成“已注销用户”" },
];
