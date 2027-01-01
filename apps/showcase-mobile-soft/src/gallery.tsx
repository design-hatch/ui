import type { ComponentType } from "react";
import { View } from "react-native";
import catalog from "../../../packages/mobile-soft/catalog";
import { MATRICES, MATRIX_GROUP } from "./combos/matrices";
import { PRODUCTS } from "./combos/products";

type Catalog = {
  groups: Record<string, { title: string; components: Record<string, { title: string }> }>;
};

type Entry = {
  name: string;
  title: string;
  /** 目录里的分组名：组件是分类，成品是 combos/products.ts 里的分组，矩阵都在一组 */
  category: string;
  /** 示例文件的路径，相对它所在的那个目录 */
  path: string;
  /** 示例在哪：组件的在 demos/，成品和矩阵的在 combos/ 里各自的目录 */
  from: "demos" | "products" | "matrices";
};

/** 顺序按 catalog.ts */
function list({ groups }: Catalog): Entry[] {
  return Object.entries(groups).flatMap(([group, { title: category, components }]) =>
    Object.entries(components).map(([name, { title }]) => ({
      name,
      title,
      category,
      path: `./${group}/${name}.tsx`,
      from: "demos",
    })),
  );
}

const components = list(catalog);

const products: Entry[] = Object.entries(PRODUCTS).flatMap(([category, items]) =>
  Object.entries(items).map(([name, title]) => ({
    name,
    title,
    category,
    path: `./${name}.tsx`,
    from: "products",
  })),
);

const matrices: Entry[] = Object.entries(MATRICES).map(([name, title]) => ({
  name,
  title,
  category: MATRIX_GROUP,
  path: `./${name}.tsx`,
  from: "matrices",
}));

const entries = [...components, ...products, ...matrices];

/** 有组件的分类名，顺序按 catalog.ts */
export const CATEGORIES = [...new Set(components.map(({ category }) => category))];
/** 成品的分组名，顺序按 combos/products.ts */
export const PRODUCT_GROUPS = Object.keys(PRODUCTS);
export type Category = string;

/** 矩阵的名字，顺序按 combos/matrices.ts */
export const MATRIX_NAMES = matrices.map(({ name }) => name);

/** 一个分类里的组件，一个分组里的成品，或者全部矩阵 */
export const componentsIn = (category: Category) =>
  entries.filter((entry) => entry.category === category);

/** 按名字找组件、成品或矩阵：三样不重名 */
export const findComponent = (name: string) => entries.find((entry) => entry.name === name);

/** demos/ 里的示例，分类目录和组件的一样，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = require.context("./demos", true, /\.tsx$/);
const SOURCES = {
  demos,
  /** 成品的示例，文件名和 components/ 里的一样 */
  products: require.context("./combos/products", false, /\.tsx$/),
  matrices: require.context("./combos/matrices", false, /\.tsx$/),
};

/** 逐个排出组件、成品或矩阵的示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  return (
    <View className="gap-8 p-4">
      {names.map((name) => {
        const entry = findComponent(name);
        if (!entry) return null;
        const found = SOURCES[entry.from](entry.path);
        const [Demo] = Object.values(found as Record<string, ComponentType>);
        return Demo && <Demo key={name} />;
      })}
    </View>
  );
}
