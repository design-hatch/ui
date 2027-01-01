import { Link, RouterProvider } from "@tanstack/react-router";
import { type ComponentProps, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LinkProvider } from "@ui/admin/nav-link";
import { Notifier } from "@ui/admin/notification";
import { Toaster } from "@ui/admin/toast";
import { TooltipProvider } from "@ui/admin/tooltip";
import "./global.css";
import { router } from "./router";
import { startAppearance } from "./theme";

startAppearance();

/** 组件里站内的链接都走路由，不整页刷新 */
const RouterLink = ({ href, ...rest }: ComponentProps<"a"> & { href: string }) => (
  <Link {...rest} to={href} />
);

const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <StrictMode>
      <LinkProvider component={RouterLink}>
        <TooltipProvider>
          <RouterProvider router={router} />
        </TooltipProvider>
        <Toaster />
        <Notifier />
      </LinkProvider>
    </StrictMode>,
  );
