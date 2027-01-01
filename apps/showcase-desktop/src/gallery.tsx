import { CatchBoundary, Link } from "@tanstack/react-router";
import type { ComponentType } from "react";
import catalog from "../../../packages/desktop/catalog";

/** 分类，key 是 packages/desktop/src/ 里的目录名，顺序按 catalog.ts */
export const CATEGORIES = Object.entries(catalog.groups).map(([key, { title, components }]) => ({
  key,
  title,
  components: Object.entries(components).map(([name, { title }]) => ({ name, title })),
}));

export const findCategory = (key: string) => CATEGORIES.find((category) => category.key === key);

export const findComponent = (name: string) =>
  CATEGORIES.flatMap(({ key, components }) =>
    components.map((component) => ({ ...component, group: key })),
  ).find((component) => component.name === name);

/** demos/ 里的示例，分类目录和组件的一样，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const files = import.meta.glob<Record<string, ComponentType>>("./demos/*/*.tsx");

/** 打开那一页时才去取：哪个写坏了只有它自己打不开，别的照样能看 */
async function loadDemo(name: string) {
  try {
    const file = files[`./demos/${findComponent(name)?.group}/${name}.tsx`];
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

/** 逐个排出组件的示例 */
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

/** 首页：全部分类和组件 */
export function CategoryList() {
  return (
    <div className="flex flex-col gap-6 p-6">
      {CATEGORIES.map(({ key, title, components }) => (
        <section key={key} className="flex items-start gap-6">
          <h2 className="w-16 shrink-0 text-ui-md font-ui-medium">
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
