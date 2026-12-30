import type { ComponentType } from "react";
import { View } from "react-native";
import dense from "../../../packages/mobile-dense/catalog";
import soft from "../../../packages/mobile-soft/catalog";

/** 两套组件，第二套只有几个，用来看它和第一套能不能共用行为 */
export const STYLES = [
  { value: "soft", label: "第一套 soft" },
  { value: "dense", label: "第二套 dense" },
] as const;
export type Style = (typeof STYLES)[number]["value"];

/** 地址里的 style 参数，没写或写错都看第一套 */
export const styleFrom = (param?: string): Style => (param === "dense" ? "dense" : "soft");

type Catalog = {
  groups: Record<string, { title: string; components: Record<string, { title: string }> }>;
};

/** 顺序按 catalog.ts。group 是分类的目录名 */
function list({ groups }: Catalog) {
  return Object.entries(groups).flatMap(([group, { title: category, components }]) =>
    Object.entries(components).map(([name, { title }]) => ({ name, title, category, group })),
  );
}

const components = { soft: list(soft), dense: list(dense) } satisfies Record<Style, unknown>;

/** 有组件的分类名，顺序按 catalog.ts */
export const categoriesOf = (style: Style) => [
  ...new Set(components[style].map(({ category }) => category)),
];

/** 第一套的分类名 */
export const CATEGORIES = categoriesOf("soft");
export type Category = string;

export const componentsIn = (category: Category, style: Style = "soft") =>
  components[style].filter((component) => component.category === category);

export const findComponent = (name: string, style: Style = "soft") =>
  components[style].find((component) => component.name === name);

/** demos/<套>/ 里的示例，分类目录和组件的一样，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = require.context("./demos", true, /\.tsx$/);

/** 逐个排出组件的示例 */
export function Gallery({ names, style = "soft" }: { names: readonly string[]; style?: Style }) {
  return (
    <View className="gap-8 p-4">
      {names.map((name) => {
        const path = `./${style}/${findComponent(name, style)?.group}/${name}.tsx`;
        const [Demo] = Object.values(demos(path) as Record<string, ComponentType>);
        return Demo && <Demo key={name} />;
      })}
    </View>
  );
}
