import type { ComponentType } from "react";
import { View } from "react-native";
import catalog from "../../../packages/mobile-soft/catalog";

const groups = Object.entries(catalog.groups);

/** 分类名，顺序按 catalog.ts */
export const CATEGORIES = groups.map(([, { title }]) => title);
export type Category = (typeof CATEGORIES)[number];

/** 对外的组件，顺序按 catalog.ts。group 是分类的目录名 */
const components = groups.flatMap(([group, { title: category, components }]) =>
  Object.entries(components).map(([name, { title }]) => ({ name, title, category, group })),
);

export const componentsIn = (category: Category) =>
  components.filter((component) => component.category === category);

export const findComponent = (name: string) =>
  components.find((component) => component.name === name);

/** demos/soft/ 里的示例，分类目录和组件的一样，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = require.context("./demos/soft", true, /\.tsx$/);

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
