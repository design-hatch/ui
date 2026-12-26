import type { CascaderOption } from "@/components/ui/cascader-panel";

const leaf = (label: string): CascaderOption => ({ value: label, label });
const branch = (label: string, children: CascaderOption[]): CascaderOption => ({
  value: label,
  label,
  children,
});

/** 设计稿“级联面板”里的省市区 */
export const REGIONS: readonly CascaderOption[] = [
  branch("浙江", [
    branch("杭州", ["西湖区", "拱墅区", "滨江区", "余杭区"].map(leaf)),
    branch("宁波", ["海曙区", "鄞州区"].map(leaf)),
    branch("温州", ["鹿城区", "瓯海区"].map(leaf)),
    branch("绍兴", ["越城区", "柯桥区"].map(leaf)),
  ]),
  branch("江苏", [
    branch("南京", ["玄武区", "鼓楼区", "江宁区"].map(leaf)),
    branch("苏州", ["姑苏区", "吴中区"].map(leaf)),
  ]),
  branch("广东", [
    branch("广州", ["天河区", "越秀区", "海珠区"].map(leaf)),
    branch(
      "深圳",
      ["福田区", "罗湖区", "南山区", "宝安区", "龙岗区", "盐田区", "龙华区", "坪山区"].map(leaf),
    ),
  ]),
  branch("四川", [branch("成都", ["锦江区", "武侯区"].map(leaf))]),
  { value: "其他", label: "其他（暂未开通）", disabled: true },
];
