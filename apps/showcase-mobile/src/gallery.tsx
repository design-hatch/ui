import type { ComponentType } from "react";
import { View } from "react-native";
import registry, { CATEGORIES } from "../../../registry/mobile/registry";

export { CATEGORIES };
export type Category = (typeof CATEGORIES)[number];

/** demos/ 里的示例，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = require.context("./demos", false, /\.tsx$/);

/** 设计稿一页里的组件，逐一对照用。顺序按 registry.ts；分在两页的只在第一页出现 */
export function Gallery({ category }: { category: Category }) {
  const names = Object.entries(registry.components)
    .filter(([, component]) => component.categories[0] === category)
    .map(([name]) => name);
  return (
    <View className="gap-8 p-4">
      {names.map((name) => {
        const [Demo] = Object.values(demos(`./${name}.tsx`) as Record<string, ComponentType>);
        return Demo && <Demo key={name} />;
      })}
    </View>
  );
}
