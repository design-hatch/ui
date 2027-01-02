"use client";

import { useFocusKeep } from "@ui/base-web/focus-return";
import { ChevronRight, Ellipsis } from "lucide-react";
import { Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DropdownMenu, MenuItem } from "../window/dropdown-menu.tsx";
import { IconButton } from "../basic/icon-button.tsx";
import {
  cx,
  focusInner,
  type IconComponent,
  layer,
  layerHover,
  lockedText,
  mergeClasses,
  titleBarDim,
} from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { foldByCount, foldByWidth, leastWidth } from "../parts/crumb-fold.ts";
import { useCut } from "../parts/use-cut.ts";
import { useLocked } from "../parts/use-locked.ts";
import { Tooltip } from "../feedback/tooltip.tsx";

export type Crumb = {
  label: string;
  icon?: IconComponent;
  /** 换到这一级：应用里有地址的写 href，没有的写 onSelect，例如打开一个文件夹。都不写就只是文字 */
  href?: string;
  onSelect?: () => void;
};

export type BreadcrumbProps = {
  /** 从最上级到当前位置。最后一项是当前位置，不能点 */
  items: readonly Crumb[];
  /** 读屏念的名称 */
  label?: string;
  className?: string;
  classNames?: {
    /** 每一级。默认最宽 240 */
    item?: string;
  };
};

/** 分隔的箭头 12，两边各隔 2 */
const STEP = 16;
/** 省略号占多宽 */
const MORE = 28;
/** 一级最窄多少：再窄也留得下图标和一个字 */
const leastOf = ({ icon }: Crumb) => (icon ? 56 : 36);

/**
 * 面包屑 Breadcrumb：显示当前位置，点任意一级可以返回。
 * 超过 4 级，或者一行放不下时，中间的收进“…”，点开可以选；还放不下时名称截断
 */
export function Breadcrumb({ items, label = "当前位置", className, classNames }: BreadcrumbProps) {
  const crumb = mergeClasses(CRUMB, classNames?.item);
  const nav = useRef<HTMLElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const here = useRef<HTMLSpanElement>(null);
  const byCount = foldByCount(items.length);
  const [byWidth, setByWidth] = useState(0);
  const fold = Math.min(byCount + byWidth, Math.max(items.length - 2, 0));
  const hidden = items.slice(1, 1 + fold);

  const measure = () => {
    if (!nav.current || !ruler.current) return;
    const room = nav.current.getBoundingClientRect().width;
    // 藏着的时候量不出来，等出现了再量
    if (room === 0) return;
    const [more, ...crumbs] = [...ruler.current.children].map(
      (child) => child.getBoundingClientRect().width,
    );
    setByWidth(foldByWidth(crumbs, { room, step: STEP, more: more ?? 0, folded: byCount > 0 }));
  };
  useLayoutEffect(measure);
  const latest = useRef(measure);
  useEffect(() => {
    latest.current = measure;
  });
  useEffect(() => {
    const observer = new ResizeObserver(() => latest.current());
    // 尺子也看着：字体晚一步加载好时，名称会变宽
    if (nav.current) observer.observe(nav.current);
    if (ruler.current) observer.observe(ruler.current);
    return () => observer.disconnect();
  }, []);

  // 点的那一级变成当前位置、收进“…”以后，焦点停在当前位置上
  const keep = useFocusKeep(nav, () => here.current);

  return (
    <nav
      ref={nav}
      aria-label={label}
      {...keep}
      // 再窄就会压到旁边的东西，工具栏按它算能放几个工具
      style={{ minWidth: leastWidth(items.map(leastOf), { step: STEP, more: MORE }) }}
      className={mergeClasses("relative", className)}
    >
      {/* 尺子：按级数收过的几级排成一行，不显示。它把外框撑到刚好放得下，窗口变宽时才知道能放回来 */}
      <div ref={ruler} aria-hidden className="invisible flex h-0 gap-4 overflow-hidden">
        <span className={cx("order-2 w-7 shrink-0", byCount === 0 && "absolute")} />
        {[...items.slice(0, 1), ...items.slice(1 + byCount)].map((item, index, shown) => (
          <span
            key={`${index}-${item.label}`}
            className={cx(
              crumb,
              "shrink-0",
              index === shown.length - 1 ? "font-ui-medium" : "font-ui-regular",
            )}
          >
            <Text item={item} />
          </span>
        ))}
      </div>
      <ol className="flex min-w-0 items-center gap-0.5">
        {items.map((item, index) => {
          if (index > 0 && index <= fold) return null;
          const last = index === items.length - 1;
          return (
            <Fragment key={`${index}-${item.label}`}>
              {index > 0 && <Separator />}
              {index === 1 + fold && fold > 0 && (
                <>
                  <li className="flex shrink-0">
                    <DropdownMenu
                      trigger={
                        <IconButton
                          icon={Ellipsis}
                          label="中间的几级"
                          size="sm"
                          className="w-7 rounded-ui-sm"
                        />
                      }
                    >
                      {hidden.map(({ label: name, icon, href, onSelect }, at) => (
                        <MenuItem
                          key={`${at}-${name}`}
                          icon={icon}
                          disabled={href === undefined && !onSelect}
                          onSelect={onSelect}
                          render={href === undefined ? undefined : <NavLink href={href} />}
                        >
                          {name}
                        </MenuItem>
                      ))}
                    </DropdownMenu>
                  </li>
                  <Separator />
                </>
              )}
              <li style={{ minWidth: leastOf(item) }} className={cx("flex", !last && "shrink-3")}>
                <Level item={item} current={last} here={here} crumb={crumb} />
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

const CRUMB =
  "flex min-h-6 max-w-60 min-w-0 cursor-default items-center gap-1 rounded-ui-sm px-1.5 text-ui-sm select-none";

type LevelProps = {
  item: Crumb;
  current: boolean;
  here: { current: HTMLSpanElement | null };
  /** 一级的样子 */
  crumb: string;
};

function Level({ item, current, here, crumb }: LevelProps) {
  const { label, href, onSelect } = item;
  const select = onSelect && (() => onSelect());
  const text = useRef<HTMLSpanElement>(null);
  const cut = useCut(text, label);
  const locked = useLocked(text);
  const content: ReactNode = <Text item={item} text={text} />;
  const live = cx(
    crumb,
    layer,
    layerHover,
    focusInner,
    // 放在标题栏里时，外面是半粗的，上面几级不能跟着粗
    "font-ui-regular text-ui-text-secondary hover:text-ui-text-primary",
    titleBarDim,
    lockedText,
    "in-[fieldset:disabled]:[&_svg]:text-ui-text-disabled",
  );
  return (
    <Tooltip label={label} wrap placement="bottom" disabled={!cut}>
      {current ? (
        <span
          ref={here}
          // 平时停不上来，只在点的那一级没有了的时候接住焦点
          tabIndex={-1}
          aria-current="page"
          className={cx(crumb, focusInner, "font-ui-medium text-ui-text-primary", titleBarDim)}
        >
          {content}
        </span>
      ) : href !== undefined && locked ? (
        <span role="link" aria-disabled className={live}>
          {content}
        </span>
      ) : href !== undefined ? (
        <NavLink href={href} onClick={select} className={live}>
          {content}
        </NavLink>
      ) : select ? (
        <button type="button" onClick={select} className={live}>
          {content}
        </button>
      ) : (
        <span className={cx(crumb, "font-ui-regular text-ui-text-secondary", titleBarDim)}>
          {content}
        </span>
      )}
    </Tooltip>
  );
}

type TextProps = {
  item: Crumb;
  text?: { current: HTMLSpanElement | null };
};

const Text = ({ item: { icon: Icon, label }, text }: TextProps) => (
  <>
    {Icon && <Icon size={16} className={cx("shrink-0 text-ui-text-secondary", titleBarDim)} />}
    <span ref={text} className="min-w-0 truncate">
      {label}
    </span>
  </>
);

const Separator = () => (
  <li aria-hidden className={cx("shrink-0 text-ui-text-tertiary", titleBarDim)}>
    <ChevronRight size={12} />
  </li>
);
