"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { FoundPanel } from "../parts/found-panel.tsx";
import { IconSlot } from "../parts/icon-slot.tsx";
import { cx, focusInner, focusRing, mergeClasses } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { jumpTo } from "../parts/page-jump.ts";
import { slideMotion } from "../parts/transitions.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";
import { useReading } from "../parts/use-reading.ts";
import { selectedOf, useSelectedSpot } from "@ui/base-web/selected-spot";

type Face = {
  label: ReactNode;
  /** 写在文字后面，字小一号，例如搜到几条。数字很大时自己加千分位 */
  badge?: ReactNode;
  /** 写好的图标，例如 <FileText />，大小由标签定 */
  icon?: ReactNode;
};

export type TabItem = Face & {
  value: string;
  disabled?: boolean;
  /** 选中后显示的内容。没选中的也留在页面里，搜索引擎和页内查找都读得到 */
  content: ReactNode;
};

export type TabLink = Face & {
  /** 另一个页面的地址，或者 #features 这样页内的一节 */
  href: string;
  /** 正在看的是这个页面。# 开头的不用写，点了、滚到了哪一节，组件自己标 */
  current?: boolean;
};

type Common = {
  /** 读屏念的名称，例如“产品功能” */
  label: string;
  /** line 用于内容分类，pill 用于展示功能时切换画面 */
  variant?: keyof typeof LOOKS;
  /** 标签居中排，放在居中的标题下面时用 */
  centered?: boolean;
  /** 例如 mt-8 */
  className?: string;
  classNames?: {
    /** 放一排标签的那一条：下面的线、间隔 */
    box?: string;
    /** 每一个标签：高度、留白、字号 */
    item?: string;
    /** 标签下面的内容：离标签多远 */
    content?: string;
  };
};

export type TabsProps = Common &
  (
    | {
        items: readonly TabItem[];
        /** 一开始选中哪个，不写时是第一个没禁用的。选中的那个后来没有了，也回到它 */
        defaultValue?: string;
        /** 要由外面决定选中哪个时才用。不改 value，下划线和内容都不会动 */
        value?: string;
        onValueChange?: (value: string) => void;
        links?: undefined;
      }
    | {
        /** 每个标签是一个链接：分类要写进网址，或者点了滚到页内的一节时用 */
        links: readonly TabLink[];
        items?: undefined;
      }
  );

const LOOKS = {
  line: {
    // 描边画在滚动的那一层外面，标签滑动时线不动
    frame: "border-b border-ui-border-default",
    scroller: "",
    list: "gap-6",
    // 下划线占最下面 2，文字在剩下的 46 里居中
    tab: "h-ui-control-lg rounded-ui-md px-1 pb-0.5 after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:rounded-ui-full after:transition-colors after:duration-ui-fast",
    idle: "text-ui-text-secondary hover:text-ui-text-primary hover:after:bg-ui-border-default",
    selected: "text-ui-brand-text",
    own: "after:bg-ui-border-selected forced-colors:after:bg-[Highlight]",
    mark: "after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:rounded-ui-full after:bg-ui-border-selected forced-colors:after:bg-[Highlight]",
  },
  pill: {
    frame: "",
    // 四周多留 4，放得下选中那个的焦点描边
    scroller: "-m-1 p-1",
    list: "gap-2",
    tab: "h-11 rounded-ui-full px-5",
    idle: "text-ui-text-secondary hover:bg-ui-bg-hover hover:text-ui-text-primary active:bg-ui-bg-pressed",
    selected: "text-ui-brand-on-solid",
    own: "bg-ui-brand-solid forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
    mark: "rounded-ui-full bg-ui-brand-solid forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
  },
} as const;

/**
 * 标签页 Tabs：切换同一页里的几块内容。
 * 整组只停一次 Tab，按方向键换到下一个；写成 links 时是一排链接，逐个停。放不下时能横向滑动
 */
export function Tabs(props: TabsProps) {
  return props.links ? <LinkTabs {...props} /> : <PanelTabs {...props} />;
}

function PanelTabs({
  label,
  variant = "line",
  centered,
  className,
  classNames,
  items,
  defaultValue,
  value,
  onValueChange,
}: Extract<TabsProps, { links?: undefined }>) {
  const [inner, setInner] = useState(defaultValue);
  const current = selectedOf(items, value ?? inner);
  const select = (next: string) => {
    setInner(next);
    onValueChange?.(next);
  };
  const { scroller, list, mark, slid } = useStrip(variant, current, centered);
  return (
    <BaseTabs.Root
      value={current}
      onValueChange={select}
      className={mergeClasses("flex min-w-0 flex-col", className)}
    >
      <Frame variant={variant} scroller={scroller} className={classNames?.box}>
        <BaseTabs.List {...list} activateOnFocus aria-label={label}>
          {mark}
          {items.map(({ value: own, disabled = false, content: _content, ...face }) => (
            <BaseTabs.Tab
              key={own}
              value={own}
              disabled={disabled}
              data-selected={own === current || undefined}
              className={tabClass(variant, own === current, slid, disabled, classNames?.item)}
            >
              <TabFace {...face} />
            </BaseTabs.Tab>
          ))}
        </BaseTabs.List>
      </Frame>
      {items.map(({ value: own, content }) => (
        <BaseTabs.Panel
          key={own}
          value={own}
          keepMounted
          className={cx("rounded-ui-xs", focusRing)}
          // 选中一变就藏起来，不等 Base UI 的收起动画，免得两块内容同时在
          render={(panel) => (
            <FoundPanel {...panel} hidden={own !== current} onFound={() => select(own)} />
          )}
        >
          <div className={mergeClasses("pt-5 ui-tablet:pt-6", classNames?.content)}>{content}</div>
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  );
}

function LinkTabs({
  label,
  variant = "line",
  centered,
  className,
  classNames,
  links,
}: Extract<TabsProps, { items?: undefined }>) {
  const page = links.find(({ current }) => current)?.href;
  const sections = links.flatMap(({ href }) => (href.startsWith("#") ? href.slice(1) : []));
  const reading = useReading(sections, page?.startsWith("#") ? page.slice(1) : undefined);
  const selected =
    sections.length > 0 && (page === undefined || page.startsWith("#")) ? `#${reading.id}` : page;
  const { scroller, list, mark, slid } = useStrip(variant, selected, centered);
  return (
    <nav aria-label={label} className={mergeClasses("min-w-0", className)}>
      <Frame variant={variant} scroller={scroller} className={classNames?.box}>
        <ul {...list}>
          {mark && (
            <li aria-hidden className="contents">
              {mark}
            </li>
          )}
          {links.map(({ href, current: _current, ...face }) => {
            const own = href === selected;
            const section = href.startsWith("#") ? href.slice(1) : undefined;
            return (
              <li key={href}>
                <NavLink
                  href={href}
                  aria-current={own ? (section === undefined ? "page" : "location") : undefined}
                  data-selected={own || undefined}
                  onClick={
                    section === undefined
                      ? undefined
                      : (event) => {
                          if (jumpTo(event, section)) reading.choose(section);
                        }
                  }
                  className={tabClass(variant, own, slid, false, classNames?.item)}
                >
                  <TabFace {...face} />
                </NavLink>
              </li>
            );
          })}
        </ul>
      </Frame>
    </nav>
  );
}

/** 一排标签：放不下时横向滑动，选中的自动露出来；选中的标记滑到新位置 */
function useStrip(variant: keyof typeof LOOKS, current: unknown, centered = false) {
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement | null>(null);
  const spot = useSelectedSpot(root, current);
  useKeepInView(scroller, "[data-selected]", current);
  return {
    scroller,
    list: {
      ref: (node: HTMLElement | null) => {
        root.current = node;
      },
      className: cx("relative isolate flex w-max", LOOKS[variant].list, centered && "mx-auto"),
    },
    /** 标记已经能滑了，选中的标签不用再自己画 */
    slid: spot !== null,
    mark: spot && (
      <span
        aria-hidden
        style={{ width: spot.width, translate: spot.left }}
        className={cx(
          "absolute inset-y-0 left-0 -z-1",
          LOOKS[variant].mark,
          spot.slide && slideMotion,
        )}
      />
    ),
  };
}

type FrameProps = {
  variant: keyof typeof LOOKS;
  scroller: ComponentProps<"div">["ref"];
  className?: string;
  children: ReactNode;
};

const Frame = ({ variant, scroller, className, children }: FrameProps) => (
  <div className={mergeClasses(LOOKS[variant].frame, className)}>
    <div
      ref={scroller}
      className={cx(
        "relative overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-safe:scroll-smooth",
        LOOKS[variant].scroller,
      )}
    >
      {children}
    </div>
  </div>
);

function tabClass(
  variant: keyof typeof LOOKS,
  selected: boolean,
  slid: boolean,
  disabled: boolean,
  className: string | undefined,
) {
  const look = LOOKS[variant];
  return mergeClasses(
    "relative flex shrink-0 items-center gap-2 text-ui-lg whitespace-nowrap transition-colors",
    // 实色底滑过来要一会儿，上面的字跟着它一起变
    variant === "pill" ? "duration-ui-normal motion-reduce:transition-none" : "duration-ui-fast",
    look.tab,
    selected ? "font-ui-semibold" : "font-ui-medium",
    disabled ? "text-ui-text-disabled" : selected ? look.selected : look.idle,
    selected && !slid && look.own,
    // 选中的胶囊是实色底，描在里面看不出来
    variant === "pill" && selected ? focusRing : focusInner,
    className,
  );
}

const TabFace = ({ label, badge, icon }: Face) => (
  <>
    {icon && <IconSlot size={20}>{icon}</IconSlot>}
    {label}
    {badge !== undefined && (
      <span className="font-ui-number text-ui-sm font-ui-regular">{badge}</span>
    )}
  </>
);
