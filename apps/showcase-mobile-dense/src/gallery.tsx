import type { ComponentType } from "react";
import { View } from "react-native";
import catalog from "../../../packages/mobile-dense/catalog";

type Catalog = {
  groups: Record<string, { title: string; components: Record<string, { title: string }> }>;
};

/** 顺序按 catalog.ts。group 是分类的目录名 */
function list({ groups }: Catalog) {
  return Object.entries(groups).flatMap(([group, { title: category, components }]) =>
    Object.entries(components).map(([name, { title }]) => ({ name, title, category, group })),
  );
}

const components = list(catalog);

/** 有组件的分类名，顺序按 catalog.ts */
export const CATEGORIES = [...new Set(components.map(({ category }) => category))];
export type Category = string;

export const componentsIn = (category: Category) =>
  components.filter((component) => component.category === category);

export const findComponent = (name: string) =>
  components.find((component) => component.name === name);

/** demos/ 里的示例，分类目录和组件的一样，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = require.context("./demos", true, /\.tsx$/);

/** 逐个排出组件的示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  return (
    <View className="gap-8 p-4">
      {names.map((name) => {
        const path = `./${findComponent(name)?.group}/${name}.tsx`;
        const [Demo] = Object.values(demos(path) as Record<string, ComponentType>);
        return Demo && <Demo key={name} />;
      })}
    </View>
  );
}
