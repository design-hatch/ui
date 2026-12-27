import type { Option, OptionGroup } from "@/components/ui/option-panel";

/** 城市，组合框的示例用 */
export const CITIES: readonly Option[] = [
  { value: "beijing", label: "北京", keywords: "beijing bj" },
  { value: "shanghai", label: "上海", keywords: "shanghai sh" },
  { value: "guangzhou", label: "广州", keywords: "guangzhou gz" },
  { value: "shenzhen", label: "深圳", keywords: "shenzhen sz" },
  { value: "hangzhou", label: "杭州", keywords: "hangzhou hz" },
  { value: "nanjing", label: "南京", keywords: "nanjing nj" },
  { value: "suzhou", label: "苏州", keywords: "suzhou sz" },
  { value: "chengdu", label: "成都", keywords: "chengdu cd" },
  { value: "chongqing", label: "重庆", keywords: "chongqing cq" },
  { value: "wuhan", label: "武汉", keywords: "wuhan wh" },
  { value: "xian", label: "西安", keywords: "xian xa" },
  { value: "qingdao", label: "青岛", keywords: "qingdao qd", detail: "暂停服务", disabled: true },
];

/** 分了组的 */
export const CITY_GROUPS: readonly OptionGroup[] = [
  { label: "最近用过", options: CITIES.slice(0, 2) },
  { label: "全部", options: CITIES.slice(2) },
];
