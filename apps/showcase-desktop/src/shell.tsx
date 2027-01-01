import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Choice } from "./choice";
import { CATEGORIES } from "./gallery";
import { FOCUS, setInactive, useInactive } from "./inactive";
import { PLATFORMS, setPlatform, useChosenPlatform } from "./platform";
import { PlatformScope } from "./platform-scope";
import { APPEARANCES, setAppearance, useAppearance } from "./theme";

const Entry = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link
    to={to}
    activeOptions={{ exact: true }}
    className="rounded-ui-md px-2 py-1 text-ui-md text-ui-text-secondary hover:text-ui-text-primary data-[status=active]:bg-ui-bg-selected data-[status=active]:text-ui-text-primary"
  >
    {children}
  </Link>
);

/** 展示应用自己的外壳：上面是分类和三个开关，下面是示例或目录。开关对下面全部示例生效 */
export function Shell({ children }: { children: ReactNode }) {
  const appearance = useAppearance();
  const platform = useChosenPlatform();
  const inactive = useInactive();
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ui-border-default px-4 py-2">
        <nav aria-label="分类" className="flex flex-wrap gap-1">
          <Entry to="/">全部</Entry>
          {CATEGORIES.map(({ key, title }) => (
            <Entry key={key} to={`/components/${key}`}>
              {title}
            </Entry>
          ))}
          <Entry to="/combos">组合</Entry>
          <Entry to="/layouts">页面</Entry>
        </nav>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Choice
            label="深浅色"
            options={APPEARANCES}
            value={appearance}
            onValueChange={setAppearance}
          />
          <Choice label="平台" options={PLATFORMS} value={platform} onValueChange={setPlatform} />
          <Choice
            label="窗口有没有焦点"
            options={FOCUS}
            value={inactive}
            onValueChange={setInactive}
          />
        </div>
      </header>
      <PlatformScope platform={platform}>
        <main
          data-window-inactive={inactive === "1" ? "" : undefined}
          className="relative min-h-0 flex-1 overflow-y-auto"
        >
          {children}
        </main>
      </PlatformScope>
    </div>
  );
}
