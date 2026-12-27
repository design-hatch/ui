import { Link, RouterProvider } from "@tanstack/react-router";
import { type ComponentProps, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LinkProvider } from "@/components/ui/nav-link";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./global.css";
import { startInactive } from "./inactive";
import { startPlatform } from "./platform";
import { router } from "./router";
import { startZoom } from "./stage/zoom";
import { startAppearance } from "./theme";

startAppearance();
startPlatform();
startInactive();
startZoom();

/** 组件里应用内的链接都走路由，不整页刷新 */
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
      </LinkProvider>
    </StrictMode>,
  );
