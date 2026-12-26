import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LinkProvider } from "@/components/ui/nav-link";
import { Toaster } from "@/components/ui/toast";
import { CATEGORIES, componentsIn, findComponent, Gallery } from "./gallery";
import { LayoutList } from "./layout-list";
import { SCREENS } from "./layouts/catalog";
import { SampleLink } from "./sample-link";
import { Shell } from "./shell";
import { Widths } from "./widths";

const NotFound = () => (
  <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
    <p className="text-ui-lg text-ui-text-secondary">没有这一页。</p>
    <Button href="/" variant="elevated">
      回到开头
    </Button>
  </div>
);

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster />
    </>
  ),
  notFoundComponent: NotFound,
});

/** 带导航的页面 */
const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: "shell", component: Shell });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/layouts" });
  },
});

const categoryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/category/$category",
  loader: ({ params }) => {
    const category = CATEGORIES.find((name) => name === params.category);
    if (!category) throw notFound();
    return category;
  },
  component: function Category() {
    const names = componentsIn(categoryRoute.useLoaderData()).map(({ name }) => name);
    return <Gallery names={names} />;
  },
});

const componentRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/component/$name",
  loader: ({ params }) => {
    if (!findComponent(params.name)) throw notFound();
    return params.name;
  },
  component: function Component() {
    return <Gallery names={[componentRoute.useLoaderData()]} />;
  },
});

const layoutsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/layouts",
  component: LayoutList,
});

const findScreen = ({ params }: { params: { name: string } }) => {
  if (!(params.name in SCREENS)) throw notFound();
  return params.name;
};

/** 样板页面占满整个窗口，用浏览器的返回回到目录 */
const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/layout/$name",
  loader: findScreen,
  component: function Layout() {
    const name = layoutRoute.useLoaderData();
    return (
      <LinkProvider key={name} component={SampleLink}>
        {SCREENS[name]?.()}
      </LinkProvider>
    );
  },
});

/** 同一个页面换着宽度看 */
const widthsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/widths/$name",
  loader: findScreen,
  component: function WidthsPage() {
    const name = widthsRoute.useLoaderData();
    return <Widths key={name} name={name} />;
  },
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    shellRoute.addChildren([categoryRoute, componentRoute, layoutsRoute]),
    layoutRoute,
    widthsRoute,
  ]),
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
