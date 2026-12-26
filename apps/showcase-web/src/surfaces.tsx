import type { ReactNode } from "react";
import type { Surface } from "@/components/ui/field-box";
import { White } from "./row";

/** 同一组样子在页面底色和白色面板上各放一遍，每格最宽 360，和设计稿一样 */
export function Surfaces({ children }: { children: (on: Surface) => ReactNode }) {
  const grid = "grid grid-cols-1 items-start gap-6 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3";
  return (
    <div className="flex flex-col gap-8">
      <div className={grid}>{children("page")}</div>
      <White>
        <div className={grid}>{children("panel")}</div>
      </White>
    </div>
  );
}

/** 放进 <form> 里看交上去的是什么 */
export function submitted(form: HTMLFormElement) {
  return [...new FormData(form)].map(([name, value]) => `${name}=${value}`).join("\n");
}
