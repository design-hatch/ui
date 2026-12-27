import { Link, Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PlatformProvider } from "@/components/ui/platform";
import { CATEGORIES } from "./gallery";
import { setInactive, useInactive } from "./inactive";
import { PLATFORMS, setPlatform, useChosenPlatform } from "./platform";
import { APPEARANCES, setAppearance, useAppearance } from "./theme";

const FOCUS = [
  { value: false, label: "有焦点" },
  { value: true, label: "没有焦点" },
];

/** 顶上的一个开关。只用原生的按钮，组件写坏了也还能切 */
function Choice<T extends string | boolean>({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-ui-md bg-ui-bg-sunken p-0.5">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onValueChange(option.value)}
          className="h-7 rounded-ui-sm px-2.5 text-ui-sm text-ui-text-secondary aria-pressed:bg-ui-bg-surface aria-pressed:text-ui-text-primary"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

const NavLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link
    to={to}
    activeOptions={{ exact: true }}
    className="rounded-ui-md px-2 py-1 text-ui-md text-ui-text-secondary hover:text-ui-text-primary data-[status=active]:bg-ui-bg-selected data-[status=active]:text-ui-text-primary"
  >
    {children}
  </Link>
);

/** 展示应用自己的外壳：上面是分类和三个开关，下面是示例。开关对下面全部示例生效 */
export function Shell() {
  const appearance = useAppearance();
  const platform = useChosenPlatform();
  const inactive = useInactive();
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ui-border-default px-4 py-2">
        <nav aria-label="分类" className="flex flex-wrap gap-1">
          <NavLink to="/">全部</NavLink>
          {CATEGORIES.map(({ key, title }) => (
            <NavLink key={key} to={`/components/${key}`}>
              {title}
            </NavLink>
          ))}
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
      <PlatformProvider platform={platform}>
        <main
          data-window-inactive={inactive ? "" : undefined}
          className="relative min-h-0 flex-1 overflow-y-auto"
        >
          <Outlet />
        </main>
      </PlatformProvider>
    </div>
  );
}
