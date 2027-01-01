import type { ComponentType } from "react";
import catalog from "../../../packages/admin/catalog";
import { MATRICES, MATRIX_GROUP } from "./combos/matrices";
import { PRODUCTS } from "./combos/products";

type Entry = {
  name: string;
  title: string;
  /** 目录里的分组名：组件是分类，成品是 combos/products.ts 里的分组，矩阵都在一组 */
  category: string;
  /** 示例文件的路径 */
  path: string;
};

const groups = Object.entries(catalog.groups);

/** 分类名，顺序按 catalog.ts */
export const CATEGORIES = groups.map(([, { title }]) => title);
export type Category = (typeof CATEGORIES)[number];
/** 成品的分组名，顺序按 combos/products.ts */
export const PRODUCT_GROUPS = Object.keys(PRODUCTS) as (keyof typeof PRODUCTS)[];
export { MATRIX_GROUP };

const entries: readonly Entry[] = [
  ...groups.flatMap(([group, { title: category, components }]) =>
    Object.entries(components).map(([name, { title }]) => ({
      name,
      title,
      category,
      path: `./demos/${group}/${name}.tsx`,
    })),
  ),
  ...Object.entries(MATRICES).map(([name, title]) => ({
    name,
    title,
    category: MATRIX_GROUP,
    path: `./combos/matrices/${name}.tsx`,
  })),
  ...Object.entries(PRODUCTS).flatMap(([category, items]) =>
    Object.entries(items).map(([name, title]) => ({
      name,
      title,
      category,
      path: `./combos/products/${name}.tsx`,
    })),
  ),
];

/** 一个分类里的组件，一个分组里的成品，或者全部矩阵 */
export const componentsIn = (category: string) =>
  entries.filter((entry) => entry.category === category);

/** 按名字找组件、成品或矩阵，三样不重名 */
export const findComponent = (name: string) => entries.find((entry) => entry.name === name);

/** 每个文件只导出一个组件，文件和登记的名字一样。新增示例不用改这里 */
const demos = import.meta.glob<Record<string, ComponentType>>(
  ["./demos/*/*.tsx", "./combos/products/*.tsx", "./combos/matrices/*.tsx"],
  { eager: true },
);

/** 逐个排出组件、成品或矩阵的示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  if (names.length === 0)
    return <p className="p-6 text-ui-md text-ui-text-secondary">这一类还没做。</p>;
  return (
    <div className="flex flex-col gap-10 p-6">
      {names.map((name) => {
        const entry = findComponent(name);
        const [Demo] = Object.values(demos[entry?.path ?? ""] ?? {});
        return (
          Demo && (
            <section key={name} id={name} className="flex flex-col gap-4">
              <h2 className="text-ui-xl font-ui-semibold text-ui-text-primary">{entry?.title}</h2>
              <Demo />
            </section>
          )
        );
      })}
    </div>
  );
}
