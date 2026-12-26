import { Outlet, useLocation } from "@tanstack/react-router";
import { pageWidth } from "@/components/ui/lib";
import { SiteHeader } from "@/components/ui/site-header";
import { APPEARANCES, setAppearance, useAppearance } from "./theme";
import { CATEGORIES, componentsIn } from "./gallery";

/** 展示应用自己的外壳，用的就是这里的顶部导航 */
export function Shell() {
  const path = decodeURIComponent(useLocation({ select: ({ pathname }) => pathname }));
  const appearance = useAppearance();
  return (
    <>
      <SiteHeader
        brand="网站端组件"
        tone="solid"
        entries={[
          ...CATEGORIES.map((category) => {
            const all = `/category/${category}`;
            const names = componentsIn(category).map(({ name }) => `/component/${name}`);
            return {
              label: category,
              current: path === all || names.includes(path),
              menu: {
                groups: [
                  {
                    links: [
                      { label: "排在一页看", href: all, current: path === all },
                      ...componentsIn(category).map(({ name, title }) => ({
                        label: title,
                        href: `/component/${name}`,
                        current: path === `/component/${name}`,
                      })),
                    ],
                  },
                ],
              },
            };
          }),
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
            className="rounded-ui-full px-3 py-1 text-ui-text-secondary aria-pressed:bg-ui-brand-muted aria-pressed:font-medium aria-pressed:text-ui-brand-text"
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
