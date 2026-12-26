import type { ComponentType } from "react";
import { View } from "react-native";
import registry, { CATEGORIES } from "../../../registry/mobile/registry";

export { CATEGORIES };
export type Category = (typeof CATEGORIES)[number];

/** 对外的组件，顺序按 registry.ts */
const components = Object.entries(registry.components).map(([name, { title, categories }]) => ({
  name,
  title,
  // 分在两页的只在第一页出现
  category: categories[0],
}));

export const componentsIn = (category: Category) =>
  components.filter((component) => component.category === category);

export const findComponent = (name: string) =>
  components.find((component) => component.name === name);

/** demos/ 里的示例，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = require.context("./demos", false, /\.tsx$/);

/** 逐个排出组件的示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  return (
    <View className="gap-8 p-4">
      {names.map((name) => {
        const [Demo] = Object.values(demos(`./${name}.tsx`) as Record<string, ComponentType>);
        return Demo && <Demo key={name} />;
      })}
    </View>
  );
}
