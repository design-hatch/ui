import { Link } from "@tanstack/react-router";
import { buttonClass } from "@/components/ui/button";
import { pageWidth } from "@/components/ui/lib";
import { SCREENS } from "./layouts/catalog";
import { LAYOUTS } from "./layouts/names";

/** 样板页面的目录，做好的才点得开 */
export function LayoutList() {
  return (
    <div className={`${pageWidth} flex flex-col gap-6 py-10`}>
      <p className="text-ui-lg text-ui-text-secondary">
        页面占满整个窗口，看完用浏览器的返回回到这里。“换宽度看”把页面放进手机、平板和桌面宽的框里。
      </p>
      {Object.entries(LAYOUTS).map(([layout, states]) => (
        <section key={layout} className="flex flex-col gap-2 ui-tablet:flex-row ui-tablet:gap-6">
          <h2 className="w-24 shrink-0 pt-2 text-ui-lg font-semibold">{layout}</h2>
          <ul className="flex flex-wrap gap-3">
            {states.map((state) => {
              const name = `${layout}_${state}`;
              return (
                <li key={state} className="flex">
                  {name in SCREENS ? (
                    <>
                      <Link
                        to="/layout/$name"
                        params={{ name }}
                        className={buttonClass({ variant: "elevated", size: "md" })}
                      >
                        {state}
                      </Link>
                      <Link
                        to="/widths/$name"
                        params={{ name }}
                        className={buttonClass({ variant: "ghost", size: "md" })}
                      >
                        换宽度看
                      </Link>
                    </>
                  ) : (
                    <span
                      title="待做"
                      className="flex h-10 items-center rounded-ui-full bg-ui-bg-disabled px-4 text-ui-md text-ui-text-disabled"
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
