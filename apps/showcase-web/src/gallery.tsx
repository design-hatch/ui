import type { ComponentType } from "react";
import { pageWidth } from "@ui/web/lib";
import catalog from "../../../packages/web/catalog";
import { MATRICES, MATRIX_GROUP } from "./combos/matrices";
import { PRODUCTS } from "./combos/products";

type Entry = {
  name: string;
  title: string;
  /** 分类名，成品的是 combos/products.ts 里的分组，矩阵都在一组 */
  category: string;
  /** 示例文件的路径 */
  demo: string;
};

/** 对外的组件，顺序按 catalog.ts */
const components: Entry[] = Object.entries(catalog.groups).flatMap(
  ([group, { title: category, components }]) =>
    Object.entries(components).map(([name, { title }]) => ({
      name,
      title,
      category,
      demo: `./demos/${group}/${name}.tsx`,
    })),
);

/** 用组件拼的成品，顺序按 combos/products.ts */
const products: Entry[] = Object.entries(PRODUCTS).flatMap(([category, items]) =>
  Object.entries(items).map(([name, title]) => ({
    name,
    title,
    category,
    demo: `./combos/products/${name}.tsx`,
  })),
);

/** 放在一起看的矩阵，顺序按 combos/matrices.ts */
const matrices: Entry[] = Object.entries(MATRICES).map(([name, title]) => ({
  name,
  title,
  category: MATRIX_GROUP,
  demo: `./combos/matrices/${name}.tsx`,
}));

const entries = [...components, ...products, ...matrices];

/** 组件的分类名 */
export const CATEGORIES = Object.values(catalog.groups).map(({ title }) => title);
/** “组合”里的几组：矩阵在前，成品在后 */
export const COMBO_GROUPS = [MATRIX_GROUP, ...Object.keys(PRODUCTS)];

/** 一个分类，或者“组合”里的一组有哪些。没有这个名字时是空的 */
export const entriesIn = (category: string) =>
  entries.filter((entry) => entry.category === category);

export const findEntry = (name: string) => entries.find((entry) => entry.name === name);

/** 每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = import.meta.glob<Record<string, ComponentType>>(
  ["./demos/*/*.tsx", "./combos/products/*.tsx", "./combos/matrices/*.tsx"],
  { eager: true },
);

/** 逐个排出示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  return (
    <div className={`${pageWidth} flex flex-col gap-14 py-10`}>
      {names.map((name) => {
        const entry = findEntry(name);
        const [Demo] = Object.values(demos[entry?.demo ?? ""] ?? {});
        return (
          Demo && (
            <section key={name} id={name} className="flex flex-col gap-5">
              <h2 className="text-ui-2xl font-ui-bold text-ui-text-primary">{entry?.title}</h2>
              <Demo />
            </section>
          )
        );
      })}
    </div>
  );
}
