import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  Outlet,
} from "@tanstack/react-router";
import {
  CATEGORIES,
  CategoryList,
  findCategory,
  findComponent,
  Gallery,
  loadDemos,
  PRODUCT_GROUPS,
} from "./gallery";
import { LayoutList } from "./layout-list";
import { isScreenName } from "./layouts/names";
import { Screen } from "./screen";
import { Shell } from "./shell";
import { WindowStage } from "./stage/window-stage";

const NotFound = () => (
  <p className="p-6 text-ui-md text-ui-text-secondary">没有这一页，从上面重新选。</p>
);

const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: () => (
    <Shell>
      <NotFound />
    </Shell>
  ),
});

/** 带外壳的页面 */
const shellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "shell",
  component: () => (
    <Shell>
      <Outlet />
    </Shell>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/",
  component: () => <CategoryList categories={CATEGORIES} />,
});

/** 用组件库拼的成品 */
const combosRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/combos",
  component: () => <CategoryList categories={PRODUCT_GROUPS} />,
});

const categoryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/components/$category",
  loader: ({ params }) => {
    const category = findCategory(params.category);
    if (!category) throw notFound();
    return loadDemos(category.components.map(({ name }) => name));
  },
  notFoundComponent: NotFound,
  component: function Category() {
    return <Gallery demos={categoryRoute.useLoaderData()} />;
  },
});

const componentRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/component/$name",
  loader: ({ params }) => {
    if (!findComponent(params.name)) throw notFound();
    return loadDemos([params.name]);
  },
  notFoundComponent: NotFound,
  component: function Component() {
    return <Gallery demos={componentRoute.useLoaderData()} />;
  },
});

const layoutsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/layouts",
  component: LayoutList,
});

/** 名字写错时没有这一页；名字对、还没做的照样打开，页面里写着还没做 */
const screenName = ({ params }: { params: { name: string } }) => {
  if (!isScreenName(params.name)) throw notFound();
  return params.name;
};

/** 页面本身，铺满窗口 */
const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/layout/$name",
  loader: screenName,
  component: function Layout() {
    return <Screen name={layoutRoute.useLoaderData()} />;
  },
});

/** 台子：按画板的大小放一个窗口，里面打开上面那个地址 */
const windowRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/window/$name",
  loader: screenName,
  component: function Window() {
    return <WindowStage name={windowRoute.useLoaderData()} />;
  },
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    shellRoute.addChildren([indexRoute, categoryRoute, componentRoute, combosRoute, layoutsRoute]),
    layoutRoute,
    windowRoute,
  ]),
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
