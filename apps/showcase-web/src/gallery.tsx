import type { ComponentType } from "react";
import { pageWidth } from "@/components/ui/lib";
import registry from "../../../registry/web/registry";

const groups = Object.values(registry.groups);

/** 分类名，顺序按 registry.ts */
export const CATEGORIES = groups.map((group) => group.title);
export type Category = (typeof CATEGORIES)[number];

/** 对外的组件，顺序按 registry.ts */
const components = groups.flatMap(({ title: category, components }) =>
  Object.entries(components).map(([name, { title }]) => ({ name, title, category })),
);

export const componentsIn = (category: Category) =>
  components.filter((component) => component.category === category);

export const findComponent = (name: string) =>
  components.find((component) => component.name === name);

/** demos/ 里的示例，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = import.meta.glob<Record<string, ComponentType>>("./demos/*.tsx", { eager: true });

/** 逐个排出组件的示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  return (
    <div className={`${pageWidth} flex flex-col gap-14 py-10`}>
      {names.map((name) => {
        const [Demo] = Object.values(demos[`./demos/${name}.tsx`] ?? {});
        return (
          Demo && (
            <section key={name} id={name} className="flex flex-col gap-5">
              <h2 className="text-ui-2xl font-bold text-ui-text-primary">
                {findComponent(name)?.title}
              </h2>
              <Demo />
            </section>
          )
        );
      })}
    </div>
  );
}
