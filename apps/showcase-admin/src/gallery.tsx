import type { ComponentType } from "react";
import registry from "../../../registry/admin/registry";

const groups = Object.entries(registry.groups);

/** 分类名，顺序按 registry.ts */
export const CATEGORIES = groups.map(([, { title }]) => title);
export type Category = (typeof CATEGORIES)[number];

/** 对外的组件，顺序按 registry.ts。group 是分类的目录名 */
const components = groups.flatMap(([group, { title: category, components }]) =>
  Object.entries(components).map(([name, { title }]) => ({ name, title, category, group })),
);

export const componentsIn = (category: Category) =>
  components.filter((component) => component.category === category);

export const findComponent = (name: string) =>
  components.find((component) => component.name === name);

/** demos/ 里的示例，分类目录和组件的一样，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = import.meta.glob<Record<string, ComponentType>>("./demos/*/*.tsx", { eager: true });

/** 逐个排出组件的示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  if (names.length === 0)
    return <p className="p-6 text-ui-md text-ui-text-secondary">这一类还没做。</p>;
  return (
    <div className="flex flex-col gap-10 p-6">
      {names.map((name) => {
        const component = findComponent(name);
        const [Demo] = Object.values(demos[`./demos/${component?.group}/${name}.tsx`] ?? {});
        return (
          Demo && (
            <section key={name} id={name} className="flex flex-col gap-4">
              <h2 className="text-ui-xl font-semibold text-ui-text-primary">{component?.title}</h2>
              <Demo />
            </section>
          )
        );
      })}
    </div>
  );
}
