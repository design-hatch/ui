"use client";

import { Menu } from "@base-ui/react/menu";
import { Check, ChevronDown, Globe } from "lucide-react";
import { cx, focusInner, focusRing } from "../common/lib.ts";
import { popMotion } from "./transitions.ts";

export type Language = {
  /** 用这种语言自己的写法，例如“简体中文”“English” */
  label: string;
  /** 语言代码，例如 zh-CN、en */
  lang: string;
  /** 这一页的另一种语言版本 */
  href: string;
};

export type LanguageMenuProps = {
  languages: readonly Language[];
  /** 正在用的语言代码 */
  current: string;
};

/** 页脚里的语言切换：每种语言是一个链接，搜索引擎也能顺着找到 */
export function LanguageMenu({ languages, current }: LanguageMenuProps) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={`语言：${languages.find(({ lang }) => lang === current)?.label ?? current}`}
        className={cx(
          "inline-flex items-center gap-1 rounded-ui-xs text-ui-md text-ui-text-secondary transition-colors duration-ui-fast hover:text-ui-text-primary",
          focusRing,
        )}
      >
        <Globe size={16} className="shrink-0" />
        {languages.find(({ lang }) => lang === current)?.label ?? current}
        <ChevronDown size={16} className="shrink-0" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          side="top"
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="z-50"
        >
          <Menu.Popup
            className={cx(
              "flex w-50 flex-col gap-0.5 rounded-ui-2xl ground-ui-raised bg-ui-bg-raised p-2 shadow-ui-lg outline-none forced-colors:border",
              popMotion,
            )}
          >
            {languages.map(({ label, lang, href }) => {
              const selected = lang === current;
              return (
                <Menu.LinkItem
                  key={lang}
                  href={href}
                  lang={lang}
                  hrefLang={lang}
                  aria-current={selected || undefined}
                  className={cx(
                    "flex min-h-11 items-center gap-2 rounded-ui-lg px-3 text-ui-lg",
                    "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2",
                    selected
                      ? "bg-ui-brand-muted font-ui-medium text-ui-brand-text"
                      : "text-ui-text-primary data-highlighted:bg-ui-bg-hover",
                    focusInner,
                  )}
                >
                  <span className="flex-1">{label}</span>
                  {selected && <Check size={20} className="shrink-0" />}
                </Menu.LinkItem>
              );
            })}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
