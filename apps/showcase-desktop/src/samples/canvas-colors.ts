/** 常用颜色由使用的人传，组件自己不带。和设计稿里的图表色一样 */
export const SWATCHES = [
  { value: "#257DE0", label: "蓝色" },
  { value: "#F47230", label: "橙色" },
  { value: "#00B894", label: "青色" },
  { value: "#F2A600", label: "黄色" },
  { value: "#EE7FAC", label: "粉色" },
  { value: "#008A17", label: "绿色" },
  { value: "#6A4CE2", label: "紫色" },
  { value: "#EC4647", label: "红色" },
];

/** 有很浅的颜色，看得出边界和勾的颜色 */
export const LIGHT_SWATCHES = [
  { value: "#FFFFFF", label: "白色" },
  { value: "#FDE68A", label: "浅黄" },
  { value: "#000000", label: "黑色" },
  ...SWATCHES,
];
