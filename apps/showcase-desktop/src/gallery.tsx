import { Link } from "@tanstack/react-router";
import type { ComponentType } from "react";
import registry from "../../../registry/desktop/registry";

/** 分类，key 是 registry/desktop/ui/ 里的目录名，顺序按 registry.ts */
export const CATEGORIES = Object.entries(registry.groups).map(([key, { title, components }]) => ({
  key,
  title,
  components: Object.entries(components).map(([name, { title }]) => ({ name, title })),
}));

export const findCategory = (key: string) => CATEGORIES.find((category) => category.key === key);

export const findComponent = (name: string) =>
  CATEGORIES.flatMap(({ components }) => components).find((component) => component.name === name);

/** demos/ 里的示例，每个文件只导出一个组件，文件和组件同名。新增示例不用改这里 */
const demos = import.meta.glob<Record<string, ComponentType>>("./demos/*.tsx", { eager: true });

/** 逐个排出组件的示例 */
export function Gallery({ names }: { names: readonly string[] }) {
  return (
    <div className="flex flex-col gap-10 p-6">
      {names.map((name) => {
        const [Demo] = Object.values(demos[`./demos/${name}.tsx`] ?? {});
        return (
          Demo && (
            <section key={name} id={name} className="flex flex-col gap-4">
              <h2 className="text-ui-xl font-semibold text-ui-text-primary">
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

/** 首页：全部分类和组件 */
export function CategoryList() {
  return (
    <div className="flex flex-col gap-6 p-6">
      {CATEGORIES.map(({ key, title, components }) => (
        <section key={key} className="flex items-start gap-6">
          <h2 className="w-16 shrink-0 text-ui-md font-medium">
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
