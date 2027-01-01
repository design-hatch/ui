import { CatchBoundary, Link } from "@tanstack/react-router";
import type { ComponentType } from "react";
import catalog from "../../../packages/desktop/catalog";
import { MATRICES, MATRIX_GROUP } from "./combos/matrices";
import { PRODUCTS } from "./combos/products";

type Entry = {
  name: string;
  title: string;
  /** 示例在哪个文件 */
  path: string;
};
type Category = { key: string; title: string; components: readonly Entry[] };

/** 组件的分类，key 是 packages/desktop/src/ 里的目录名，顺序按 catalog.ts */
export const CATEGORIES: readonly Category[] = Object.entries(catalog.groups).map(
  ([key, { title, components }]) => ({
    key,
    title,
    components: Object.entries(components).map(([name, { title }]) => ({
      name,
      title,
      path: `./demos/${key}/${name}.tsx`,
    })),
  }),
);

/** 矩阵或一组成品，示例在 combos/ 的哪个目录 */
const comboGroup = (title: string, dir: string, items: Record<string, string>): Category => ({
  key: title,
  title,
  components: Object.entries(items).map(([name, title]) => ({
    name,
    title,
    path: `./combos/${dir}/${name}.tsx`,
  })),
});

/** “组合”里的几组：矩阵在前，成品在后，顺序按 combos/matrices.ts 和 combos/products.ts */
export const COMBO_GROUPS: readonly Category[] = [
  comboGroup(MATRIX_GROUP, "matrices", MATRICES),
  ...Object.entries(PRODUCTS).map(([title, items]) => comboGroup(title, "products", items)),
];

const ALL = [...CATEGORIES, ...COMBO_GROUPS];

/** 一个分类、矩阵，或者一组成品：名字不重复 */
export const findCategory = (key: string) => ALL.find((category) => category.key === key);

/** 按名字找组件、矩阵或成品：不重名 */
export const findComponent = (name: string) =>
  ALL.flatMap(({ components }) => components).find((component) => component.name === name);

/** 每个文件只导出一个组件，文件和组件、矩阵、成品同名。新增示例不用改这里 */
const files = import.meta.glob<Record<string, ComponentType>>([
  "./demos/*/*.tsx",
  "./combos/*/*.tsx",
]);

/** 打开那一页时才去取：哪个写坏了只有它自己打不开，别的照样能看 */
async function loadDemo(name: string) {
  try {
    const file = files[findComponent(name)?.path ?? ""];
    const [Demo] = Object.values((await file?.()) ?? {});
    return { name, Demo };
  } catch (error) {
    return { name, problem: String(error) };
  }
}

export const loadDemos = (names: readonly string[]) => Promise.all(names.map(loadDemo));

const Broken = ({ problem }: { problem: string }) => (
  <p role="alert" className="text-ui-sm whitespace-pre-wrap text-ui-error-text">
    这个示例打不开：{problem}
  </p>
);

/** 逐个排出组件、矩阵或成品的示例 */
export function Gallery({ demos }: { demos: Awaited<ReturnType<typeof loadDemos>> }) {
  return (
    <div className="flex flex-col gap-10 p-6">
      {demos.map(({ name, Demo, problem }) => (
        <section key={name} id={name} className="flex flex-col gap-4">
          <h2 className="text-ui-xl font-ui-semibold text-ui-text-primary">
            {findComponent(name)?.title}
          </h2>
          {problem && <Broken problem={problem} />}
          {Demo && (
            <CatchBoundary
              getResetKey={() => name}
              errorComponent={({ error }) => <Broken problem={String(error)} />}
            >
              <Demo />
            </CatchBoundary>
          )}
        </section>
      ))}
    </div>
  );
}

/** 目录：每个分类或分组一行，后面是里面的几个 */
export function CategoryList({ categories }: { categories: readonly Category[] }) {
  return (
    <div className="flex flex-col gap-6 p-6">
      {categories.map(({ key, title, components }) => (
        <section key={key} className="flex items-start gap-6">
          <h2 className="w-28 shrink-0 text-ui-md font-ui-medium">
            <Link to="/components/$category" params={{ category: key }} className="hover:underline">
              {title}
            </Link>
          </h2>
          <ul className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-x-6 gap-y-2">
            {components.map(({ name, title }) => (
              <li key={name}>
                <Link
                  to="/component/$name"
                  params={{ name }}
                  className="text-ui-md text-ui-text-secondary hover:text-ui-text-primary hover:underline"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
