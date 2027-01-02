import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { NoResult } from "./components/page-states";
import {
  CATEGORIES,
  type Category,
  componentsIn,
  findComponent,
  Gallery,
  MATRIX_GROUP,
  PRODUCT_GROUPS,
} from "./gallery";
import { LayoutList } from "./layout-list";
import { SCREENS } from "./layouts/catalog";
import { Tasks } from "./layouts/screens/tasks";
import { Shell } from "./shell";

const NotFound = () => (
  <div className="flex min-h-dvh items-center justify-center">
    <NoResult title="没有这一页" message="从左边的菜单里重新选。" />
  </div>
);

const rootRoute = createRootRoute({ component: Outlet, notFoundComponent: NotFound });

/** 带菜单的页面 */
const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: "shell", component: Shell });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/category/$category", params: { category: "基础" satisfies Category } });
  },
});

const categoryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/category/$category",
  loader: ({ params }) => {
    const category = [...CATEGORIES, MATRIX_GROUP, ...PRODUCT_GROUPS].find(
      (name) => name === params.category,
    );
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

/** 样板页面占满整个窗口，用浏览器的返回回到目录 */
const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/layout/$name",
  loader: ({ params }) => {
    if (!(params.name in SCREENS)) throw notFound();
    return params.name;
  },
  component: function Layout() {
    const name = layoutRoute.useLoaderData();
    return (
      <>
        {/* 换一屏时重新来过，不带着上一屏勾选的行 */}
        <div key={name}>{SCREENS[name]?.()}</div>
        {/* 任务进度在页面外面，换一屏还在。登录那几屏没有 */}
        {!name.startsWith("账号") && <Tasks />}
      </>
    );
  },
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    shellRoute.addChildren([categoryRoute, componentRoute, layoutsRoute]),
    layoutRoute,
  ]),
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
