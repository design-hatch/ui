import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  Outlet,
} from "@tanstack/react-router";
import { CategoryList, findCategory, findComponent, Gallery } from "./gallery";
import { Shell } from "./shell";

const NotFound = () => (
  <p className="p-6 text-ui-md text-ui-text-secondary">没有这一页，从上面重新选。</p>
);

const rootRoute = createRootRoute({ component: Outlet, notFoundComponent: NotFound });

/** 带外壳的页面 */
const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: "shell", component: Shell });

const indexRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/",
  component: CategoryList,
});

const categoryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/components/$category",
  loader: ({ params }) => {
    const category = findCategory(params.category);
    if (!category) throw notFound();
    return category;
  },
  component: function Category() {
    return <Gallery names={categoryRoute.useLoaderData().components.map(({ name }) => name)} />;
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

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    shellRoute.addChildren([indexRoute, categoryRoute, componentRoute]),
  ]),
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
