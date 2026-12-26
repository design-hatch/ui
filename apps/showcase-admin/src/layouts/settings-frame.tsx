import type { ReactNode } from "react";
import { cx, focusInner, type IconComponent } from "@/components/ui/lib";
import { PageHeader } from "@/components/ui/page-header";
import { useSwitchGuard } from "./leave-dialog";
import { PageBody } from "./page-body";

export type SettingsSection<Name extends string> = {
  value: Name;
  label: string;
  icon: IconComponent;
};

/** 设置这类页面：左边选分类，右边是这一类的几张卡片。改过没保存就换分类，先问一声 */
export function SettingsFrame<Name extends string>({
  title,
  description,
  sections,
  value,
  onValueChange,
  dirty,
  children,
}: {
  title: string;
  /** 写清会影响谁 */
  description: string;
  sections: readonly SettingsSection<Name>[];
  value: Name;
  onValueChange: (value: Name) => void;
  /** 有没保存的修改 */
  dirty: boolean;
  children: ReactNode;
}) {
  const label = sections.find((section) => section.value === value)?.label;
  const { switchTo, guard } = useSwitchGuard(dirty, () => {}, {
    title: `不保存“${label}”的修改？`,
  });
  return (
    <PageBody>
      <div className="flex flex-col gap-4">
        <PageHeader title={title} description={description} />
        {/* 手机上放不下两栏：分类横着排成一行，卡片在下面 */}
        <div className="flex items-start gap-4 max-md:flex-col">
          <nav
            aria-label={`${title}的分类`}
            className="relative w-52 shrink-0 rounded-ui-md p-2 inset-ring inset-ring-ui-border-default max-md:w-full max-md:overflow-x-auto"
          >
            <ul className="flex flex-col gap-0.5 max-md:w-max max-md:flex-row">
              {sections.map(({ value: own, label: text, icon: Icon }) => {
                const active = own === value;
                return (
                  <li key={own}>
                    <button
                      type="button"
                      aria-current={active || undefined}
                      onClick={() => !active && switchTo(() => onValueChange(own))}
                      className={cx(
                        "flex h-9 w-full items-center gap-2 rounded-ui-md px-3 text-left text-ui-md whitespace-nowrap transition-colors duration-ui-fast",
                        focusInner,
                        active
                          ? "bg-ui-brand-solid font-medium text-ui-brand-on-solid"
                          : "text-ui-text-primary hover:bg-ui-bg-hover",
                      )}
                    >
                      <Icon
                        size={16}
                        className={cx("shrink-0", !active && "text-ui-text-secondary")}
                      />
                      {text}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          {/* 换一类就重新画，没保存的不留着 */}
          <div key={value} className="flex w-full max-w-190 min-w-0 flex-1 flex-col gap-4">
            {children}
          </div>
        </div>
      </div>
      {guard}
    </PageBody>
  );
}
