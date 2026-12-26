import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Notifier } from "@/components/ui/notification";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./global.css";
import { router } from "./router";
import { startAppearance } from "./theme";

startAppearance();

const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <StrictMode>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
      <Toaster />
      <Notifier />
    </StrictMode>,
  );
