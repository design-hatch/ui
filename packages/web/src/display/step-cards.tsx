import type { ReactNode } from "react";

export type StepCardsProps = {
  /** 按先后排，编号自动写。三到四步，标题写动作，例如“邀请成员” */
  steps: readonly { title: string; description: ReactNode }[];
};

/** 步骤卡片 StepCards：没有底，整组放进一张白色面板。手机上竖着排，编号之间连一条线 */
export function StepCards({ steps }: StepCardsProps) {
  return (
    <ol className="flex flex-col ui-tablet:flex-row ui-tablet:gap-6 ui-desktop:gap-8">
      {steps.map(({ title, description }, index) => (
        <li
          key={title}
          className="group/step flex min-w-0 flex-1 gap-4 border-ui-border-subtle ui-tablet:flex-col ui-tablet:gap-5 ui-tablet:not-first:border-l ui-tablet:not-first:pl-6 ui-desktop:not-first:pl-8"
        >
          <span
            aria-hidden
            className="flex shrink-0 flex-col items-center gap-2 ui-tablet:items-start"
          >
            <span className="flex size-10 items-center justify-center rounded-ui-full bg-ui-brand-muted font-ui-number text-ui-xl font-ui-bold text-ui-brand-text ui-tablet:size-12 ui-tablet:text-ui-2xl forced-colors:border">
              {index + 1}
            </span>
            <span className="w-0.5 flex-1 bg-ui-border-default group-last/step:hidden ui-tablet:hidden forced-colors:bg-[CanvasText]" />
          </span>
          <div className="flex min-w-0 flex-col gap-1 pt-2 pb-8 ui-tablet:gap-2 ui-tablet:p-0">
            <h3 className="text-ui-xl leading-ui-snug font-ui-bold text-ui-text-primary ui-tablet:text-ui-2xl">
              {title}
            </h3>
            <p className="text-ui-lg leading-ui-relaxed text-ui-text-secondary">{description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
