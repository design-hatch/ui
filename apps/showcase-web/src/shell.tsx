import { Outlet, useLocation } from "@tanstack/react-router";
import { pageWidth } from "@ui/web/lib";
import { APPEARANCES, setAppearance, useAppearance } from "./theme";
import { CATEGORIES, entriesIn, PRODUCT_GROUPS } from "./gallery";
import { type NavEntry, SiteBar } from "./layouts/site-bar";

/** 一个入口，点开列出里面的每一个。几组的各占一栏 */
function entry(
  label: string,
  path: string,
  groups: readonly { category: string; title?: string }[],
): NavEntry {
  const menu = {
    groups: groups.map(({ category, title }) => ({
      title,
      links: [
        { label: "排在一页看", href: `/category/${category}` },
        ...entriesIn(category).map(({ name, title: label }) => ({
          label,
          href: `/component/${name}`,
        })),
      ].map((link) => ({ ...link, current: path === link.href })),
    })),
  };
  const current = menu.groups.some(({ links }) => links.some((link) => link.current));
  return { label, current, menu };
}

/** 展示应用自己的外壳，用的就是这里的顶部导航 */
export function Shell() {
  const path = decodeURIComponent(useLocation({ select: ({ pathname }) => pathname }));
  const appearance = useAppearance();
  return (
    <>
      <SiteBar
        brand="网站端组件"
        tone="solid"
        entries={[
          ...CATEGORIES.map((category) => entry(category, path, [{ category }])),
          entry(
            "组合",
            path,
            PRODUCT_GROUPS.map((category) => ({ category, title: category })),
          ),
          { label: "页面", href: "/layouts", current: path === "/layouts" },
        ]}
      />
      <div className={`${pageWidth} flex items-center justify-end gap-2 pt-4 text-ui-md`}>
        {APPEARANCES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={appearance === value}
            onClick={() => setAppearance(value)}
            className="rounded-ui-full px-3 py-1 text-ui-text-secondary aria-pressed:bg-ui-brand-muted aria-pressed:font-ui-medium aria-pressed:text-ui-brand-text"
          >
            {label}
          </button>
        ))}
      </div>
      <main id="main">
        <Outlet />
      </main>
    </>
  );
}
