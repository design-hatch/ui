import { Link } from "@tanstack/react-router";
import { buttonClass } from "@/components/ui/button";
import { SCREENS } from "./layouts/catalog";
import { LAYOUTS } from "./layouts/names";

/** 样板页面的目录，做好的才点得开 */
export function LayoutList() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <p className="text-ui-md text-ui-text-secondary">
        页面占满整个窗口，看完用浏览器的返回回到这里。外观在右上角换，页面里跟着变。
      </p>
      {Object.entries(LAYOUTS).map(([layout, states]) => (
        <section key={layout} className="flex items-start gap-6">
          <h2 className="w-24 shrink-0 pt-1 text-ui-md font-medium text-ui-text-primary">
            {layout}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {states.map((state) => {
              const name = `${layout}_${state}`;
              return (
                <li key={state}>
                  {name in SCREENS ? (
                    <Link
                      to="/layout/$name"
                      params={{ name }}
                      className={buttonClass({ variant: "outline" })}
                    >
                      {state}
                    </Link>
                  ) : (
                    <span
                      title="待做"
                      className="flex h-8 items-center rounded-ui-md bg-ui-bg-disabled px-3 text-ui-md text-ui-text-disabled"
                    >
                      {state}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
