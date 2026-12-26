import { ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { Banner } from "@/components/ui/banner";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { cx, focusOuter, type IconComponent, layer, layerHover } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";
import { AccountTitle } from "./account-frame";
import { type Submit, useSubmit } from "./use-submit";

export type JoinedOrg = {
  id: string;
  name: string;
  members: number;
  /** 上次登录的是这一个，标出来 */
  last?: boolean;
  /** 没有自己的标志时用的图标，也不传就用品牌标志 */
  icon?: IconComponent;
};

/** 登录后选进哪个组织。只加入了一个的，由外面跳过这一步 */
export function ChooseOrg({
  orgs,
  onChoose,
  onCreate,
}: {
  orgs: readonly JoinedOrg[];
  /** 值是 id */
  onChoose: Submit<string>;
  onCreate: () => void;
}) {
  const [chosen, setChosen] = useState<string>();
  const { status, failure, failures, submit } = useSubmit(onChoose);
  return (
    <>
      <AccountTitle
        title="选择组织"
        description={`你加入了 ${orgs.length} 个组织，进去以后也能随时切换。`}
      />
      {failure && <Banner key={failures} tone="error" title={failure} />}
      <ul aria-label="组织" className="flex flex-col gap-2">
        {orgs.map(({ id, name, members, last = false, icon: Icon }) => {
          const entering = status !== "idle" && id === chosen;
          return (
            <li key={id}>
              <button
                type="button"
                aria-busy={entering || undefined}
                onClick={() => {
                  // 正在进一个组织时，点别的不算
                  if (status !== "idle") return;
                  setChosen(id);
                  submit(id);
                }}
                className={cx(
                  "flex w-full items-center gap-3 rounded-ui-md p-3 text-left inset-ring",
                  last
                    ? "bg-ui-bg-selected inset-ring-ui-border-selected"
                    : "bg-ui-bg-surface inset-ring-ui-border-default",
                  layer,
                  layerHover,
                  focusOuter,
                )}
              >
                {Icon ? (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-ui-md bg-ui-brand-muted text-ui-brand-text">
                    <Icon size={20} />
                  </span>
                ) : (
                  <BrandLogo size={40} />
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-ui-md font-medium text-ui-text-primary">
                    {name}
                  </span>
                  <span className="text-ui-sm text-ui-text-secondary">
                    {members} 名成员{last && " · 上次登录"}
                  </span>
                </span>
                {entering ? (
                  <Spinner size={16} />
                ) : (
                  <ChevronRight size={16} className="shrink-0 text-ui-text-secondary" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <Button type="button" variant="outline" size="lg" icon={Plus} onClick={onCreate}>
        新建组织
      </Button>
    </>
  );
}
