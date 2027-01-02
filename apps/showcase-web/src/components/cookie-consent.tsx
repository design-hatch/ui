"use client";

import { Cookie } from "lucide-react";
import { type ReactNode, type RefObject, useId, useLayoutEffect, useRef, useState } from "react";
import { useFocusReturn } from "@ui/base-web/focus-return";
import { Button } from "@ui/web/button";
import { cx, focusEdge, focusRing, pageWidth } from "@ui/web/lib";
import { Switch } from "@ui/web/switch";
import { riseMotion } from "@ui/web/motion";

export type CookieOption<Value extends string = string> = {
  value: Value;
  /** 用途，例如“统计” */
  label: string;
  /** 一句话说明用来做什么，例如“了解哪些页面有用，不记录身份” */
  description: ReactNode;
};

export type CookieConsentProps<Value extends string> = {
  open: boolean;
  /** 除了必要的，还有哪几种。必要的不用写，一直开着 */
  options: readonly CookieOption<Value>[];
  /**
   * 选完了，allowed 是同意的几种：“仅必要”是空的，“全部接受”是全部。在这里保存，再把 open 改成 false。
   * 保存要等的话返回 Promise，等的时候点中的按钮显示进行中，别的点了不算
   */
  onDecide: (allowed: Value[]) => unknown;
  /** 以前同意过的，“自己选择”里先打开它们。第一次访问不传，都是关着的 */
  value?: readonly NoInfer<Value>[];
  /** 先看到哪一种。从页脚重新打开时用 detail，焦点会移进来。开着的时候改也会换过去 */
  view?: "simple" | "detail";
  /** 简要里的说明，可以带上“Cookie 说明”的链接 */
  description?: ReactNode;
  /** 必要的那一种的说明 */
  necessary?: ReactNode;
};

/**
 * Cookie 提示 CookieConsent：第一次访问时出现在底部，不锁住页面，也不抢焦点。
 * 写在 <SkipLink> 后面、顶部导航前面，按 Tab 才会先到它。放在页脚的“Cookie 设置”可以重新打开它。
 * 记住选择由项目做。服务端读得到时直接传对 open；读不到就先传 false，脚本接上后再打开，已经选过的人不会看到它闪一下
 */
export function CookieConsent<Value extends string>({
  open,
  view = "simple",
  ...rest
}: CookieConsentProps<Value>) {
  const box = useRef<HTMLElement>(null);
  const titleId = useId();
  const focusReturn = useFocusReturn(box, open, { keyboardOnly: true });
  useBottomSpace(box, open);
  // 每次打开都从头来，上一次还没存完的也不管了。关掉时留着样子慢慢淡出
  const [round, setRound] = useState({ open, count: 0 });
  if (round.open !== open) setRound({ open, count: round.count + (open ? 1 : 0) });
  return (
    <section
      ref={box}
      aria-labelledby={titleId}
      data-shown={open || undefined}
      // 手机上的轻提示看到它们就改到顶部，不挡住这里的按钮
      data-dialog=""
      data-open={open || undefined}
      {...focusReturn}
      className={cx(
        "pointer-events-none fixed inset-x-0 bottom-0 z-45 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] ui-tablet:pb-6 print:hidden",
        riseMotion,
        // 出现时不等 visibility，焦点才能马上停进来
        "data-shown:transition-[opacity,translate]",
      )}
    >
      <div className={pageWidth}>
        <Panel
          key={round.count}
          {...rest}
          open={open}
          titleId={titleId}
          view={view}
          late={round.count > 0}
        />
      </div>
    </section>
  );
}

/** 打开时在页面最底下留出它的高度：页脚看得全，Tab 停到的地方和回到顶部也不会被它挡住 */
function useBottomSpace(box: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || !open) return;
    const { body, documentElement: root } = document;
    const [padding, scrollPadding] = [body.style.paddingBottom, root.style.scrollPaddingBottom];
    body.style.paddingBottom = `calc(${getComputedStyle(body).paddingBottom} + var(--ui-bottom-space, 0px))`;
    root.style.scrollPaddingBottom = "var(--ui-bottom-space, 0px)";
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--ui-bottom-space", `${element.offsetHeight}px`),
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--ui-bottom-space");
      root.style.scrollPaddingBottom = scrollPadding;
      body.style.paddingBottom = padding;
    };
  }, [box, open]);
}

type PanelProps<Value extends string> = CookieConsentProps<Value> & {
  titleId: string;
  /** 不是一开始就在页面上的，是后来打开的 */
  late: boolean;
};

function Panel<Value extends string>({
  open,
  options,
  onDecide,
  value = [],
  view,
  description = "用来记住你的设置和统计访问情况。你可以只保留必要的部分。",
  necessary = "登录和安全需要，不能关闭",
  titleId,
  late,
}: PanelProps<Value>) {
  const title = useRef<HTMLHeadingElement>(null);
  // 页面一打开就在的不抢焦点，访客自己打开的才移进来
  const [shown, setShown] = useState({ detail: view === "detail", grab: late });
  // 简要还开着，访客就点了页脚的“Cookie 设置”。关掉以后再改的不管，正在淡出
  const [asked, setAsked] = useState(view);
  if (open && asked !== view) {
    setAsked(view);
    setShown({ detail: view === "detail", grab: true });
  }
  const [chosen, setChosen] = useState<readonly Value[]>(value);
  useLayoutEffect(() => {
    if (shown.detail && shown.grab) title.current?.focus({ preventScroll: true });
  }, [shown]);

  const [saving, setSaving] = useState<"none" | "all" | "chosen">();
  const decide = async (which: typeof saving, allowed: Value[]) => {
    if (!open || saving) return;
    const result = onDecide(allowed);
    if (!(result instanceof Promise)) return;
    setSaving(which);
    try {
      await result;
    } finally {
      setSaving(undefined);
    }
  };
  // 先关掉再慢慢存的，淡出时不变样子
  const button = (which: typeof saving) => ({
    loading: open && saving === which,
    disabled: open && saving !== undefined && saving !== which,
  });

  const all = options.map((option) => option.value);
  const heading = "text-ui-text-primary wrap-anywhere";
  const card =
    "mx-auto flex max-h-[calc(100dvh-2rem)] flex-col gap-5 overflow-y-auto rounded-ui-3xl ground-ui-raised bg-ui-bg-raised p-5 shadow-ui-lg in-data-shown:pointer-events-auto forced-colors:border";
  const onlyNecessary = (
    <Button
      variant="secondary"
      className="max-ui-tablet:flex-1"
      {...button("none")}
      onClick={() => decide("none", [])}
    >
      仅必要
    </Button>
  );

  if (shown.detail)
    return (
      <div className={cx(card, "max-w-130 ui-tablet:p-8")}>
        <h2
          ref={title}
          id={titleId}
          tabIndex={-1}
          className={cx(
            heading,
            "rounded-ui-xs text-ui-2xl leading-ui-snug font-ui-bold ui-tablet:text-ui-3xl",
            focusEdge,
          )}
        >
          选择允许的 Cookie
        </h2>
        <Choice label="必要" description={necessary} checked disabled />
        {options.map((option) => (
          <Choice
            key={option.value}
            label={option.label}
            description={option.description}
            checked={chosen.includes(option.value)}
            onCheckedChange={(on) =>
              setChosen((now) =>
                on ? [...now, option.value] : now.filter((item) => item !== option.value),
              )
            }
          />
        ))}
        <div className="flex gap-3 *:flex-1">
          {onlyNecessary}
          <Button
            {...button("chosen")}
            onClick={() =>
              decide(
                "chosen",
                all.filter((item) => chosen.includes(item)),
              )
            }
          >
            保存选择
          </Button>
        </div>
      </div>
    );

  const more = (className: string) => (
    <button
      type="button"
      onClick={() => setShown({ detail: true, grab: true })}
      className={cx(
        // 上下各扩 10，触屏上好点
        "relative shrink-0 rounded-ui-xs text-ui-lg text-ui-brand-text underline underline-offset-4 transition-colors duration-ui-fast before:absolute before:-inset-y-2.5 before:inset-x-0 hover:decoration-2 active:bg-ui-bg-pressed",
        focusRing,
        className,
      )}
    >
      自己选择
    </button>
  );
  return (
    <div
      className={cx(
        card,
        "ui-tablet:flex-row ui-tablet:items-center ui-tablet:gap-6 ui-tablet:px-6",
      )}
    >
      <Cookie aria-hidden size={28} className="shrink-0 text-ui-brand-text max-ui-tablet:hidden" />
      <div className="flex min-w-0 flex-col gap-1 ui-tablet:flex-1">
        <h2 id={titleId} className={cx(heading, "text-ui-xl font-ui-semibold")}>
          这个网站使用 Cookie
        </h2>
        <div className="text-ui-md wrap-anywhere text-ui-text-secondary">{description}</div>
      </div>
      {/* 桌面上排在两个按钮前面，手机上排在后面。写两遍，Tab 的顺序才和看到的一样 */}
      {more("max-ui-tablet:hidden")}
      <div className="flex shrink-0 gap-3">
        {onlyNecessary}
        <Button
          variant="secondary"
          className="max-ui-tablet:flex-1"
          {...button("all")}
          onClick={() => decide("all", all)}
        >
          全部接受
        </Button>
      </div>
      {more("self-center ui-tablet:hidden")}
    </div>
  );
}

type ChoiceProps = {
  label: string;
  description: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange?: (on: boolean) => void;
};

function Choice({ label, description, ...rest }: ChoiceProps) {
  const id = useId();
  return (
    <label className={cx("flex items-center gap-4", !rest.disabled && "cursor-pointer")}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 wrap-anywhere">
        <div id={id} className="text-ui-lg font-ui-medium text-ui-text-primary">
          {label}
        </div>
        <div id={`${id}-description`} className="text-ui-md text-ui-text-secondary">
          {description}
        </div>
      </div>
      <Switch {...rest} aria-labelledby={id} aria-describedby={`${id}-description`} />
    </label>
  );
}
