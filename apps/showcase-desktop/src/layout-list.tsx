import { Link } from "@tanstack/react-router";
import { Maximize2 } from "lucide-react";
import { SCREENS } from "./layouts/catalog";
import { LAYOUTS, type ScreenName } from "./layouts/names";
import { setupOf, sizeText } from "./stage/screen-setup";

/** 53 屏的目录，按画板的顺序。点名字进台子，旁边的图标是铺满浏览器打开 */
export function LayoutList() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <p className="text-ui-md text-ui-text-secondary">
        点名字，按画板的大小放在台子上看，能拖窗口的边改大小。右边的图标是铺满浏览器打开。
      </p>
      {Object.entries(LAYOUTS).map(([layout, states]) => (
        <section key={layout} className="flex items-start gap-6">
          <h2 className="w-16 shrink-0 pt-2 text-ui-md font-ui-medium">{layout}</h2>
          <ul className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-2">
            {states.map((state) => {
              const name = `${layout}_${state}` as ScreenName;
              const size = (
                <span className="ml-auto shrink-0 text-ui-xs text-ui-text-tertiary tabular-nums">
                  {name in SCREENS ? sizeText(setupOf(name)) : "待做"}
                </span>
              );
              return (
                <li
                  key={state}
                  className="flex rounded-ui-md bg-ui-bg-surface ground-ui-surface text-ui-md"
                >
                  {name in SCREENS ? (
                    <>
                      <Link
                        to="/window/$name"
                        params={{ name }}
                        className="flex min-w-0 flex-1 items-center rounded-ui-md py-2 pr-1 pl-3 hover:bg-ui-bg-hover"
                      >
                        <span className="truncate">{state}</span>
                        {size}
                      </Link>
                      <Link
                        to="/layout/$name"
                        params={{ name }}
                        aria-label={`铺满打开${name}`}
                        title="铺满"
                        className="flex w-8 shrink-0 items-center justify-center rounded-ui-md text-ui-text-secondary hover:bg-ui-bg-hover"
                      >
                        <Maximize2 size={14} />
                      </Link>
                    </>
                  ) : (
                    <span className="flex min-w-0 flex-1 items-center py-2 pr-3 pl-3 text-ui-text-disabled">
                      <span className="truncate">{state}</span>
                      {size}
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
