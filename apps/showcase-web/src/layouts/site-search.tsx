import type { ReactNode } from "react";
import { Chip, ChipGroup } from "@/components/ui/chip";
import { cx, pageWidth } from "@/components/ui/lib";
import { NavLink } from "@/components/ui/nav-link";
import { PageState } from "@/components/ui/page-state";
import type { SiteFooterProps } from "@/components/ui/site-footer";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { Tabs } from "@/components/ui/tabs";
import { Tag } from "@/components/ui/tag";
import { MoreButton } from "./blocks/more-button";
import { splitHits } from "./highlight";
import { SearchForm, type SearchFormProps } from "./search-form";
import { Panel } from "./section";
import { SitePage } from "./site-page";
import type { Submit } from "./use-submit";

const KINDS = { help: "帮助", docs: "文档", article: "文章" } as const;

export type SearchKind = keyof typeof KINDS;

export type SearchHit = {
  kind: SearchKind;
  title: string;
  href: string;
  /** 一两句话 */
  excerpt: string;
  /** 来自哪里，从大到小，例如 ["帮助中心", "团队和成员"] */
  place: readonly string[];
};

export type SiteSearchProps = {
  header?: Partial<SiteHeaderProps>;
  /** 搜索页的页脚只有一行 */
  footer: SiteFooterProps;
  search: SearchFormProps;
  /** 搜的词，从网址里读。空的时候只显示搜索框 */
  query: string;
  /** 命中的词，会标出来。不写时就是搜的词；接口把它拆开找时，拆出来的也写上 */
  terms?: readonly string[];
  /** 现在只看哪一类，不写是全部 */
  kind?: SearchKind;
  /** 每一类有几条 */
  counts: Readonly<Record<SearchKind, number>>;
  /** 只看某一类时的网址，不传 kind 是全部 */
  kindHref: (kind?: SearchKind) => string;
  hits: readonly SearchHit[];
  /** 后面还有没有 */
  more: boolean;
  /**
   * 去取后面 10 条，接在 hits 后面再结束。hits 要存在状态里，
   * 所以服务端取好第一批以后，由一个写了 "use client" 的组件包着这一页
   */
  onMore: Submit;
  /** 一条都没有时 */
  nothing: {
    illustration: ReactNode;
    /** 清空搜索以后的网址 */
    clearHref: string;
    /** 换个方向找，例如“文档”“付费” */
    topics: readonly { label: string; href: string }[];
  };
};

/** 内容 · 站内搜索：命中的词用品牌色标出来，每条写明来自哪里；没有结果时换成整页状态 */
export function SiteSearch({
  header,
  footer,
  search,
  query: written,
  terms = [written],
  kind,
  counts,
  kindHref,
  hits,
  more,
  onMore,
  nothing,
}: SiteSearchProps) {
  // 网址里可能只有空格，当作没有搜
  const query = written.trim();
  const kinds = Object.keys(KINDS) as SearchKind[];
  const total = kinds.reduce((sum, one) => sum + counts[one], 0);
  const empty = query !== "" && total === 0;
  const found = kind ? counts[kind] : total;
  return (
    <SitePage header={header} footer={footer} fill={empty}>
      <div
        className={cx(
          pageWidth,
          "pt-6 ui-tablet:pt-10 ui-desktop:pt-12",
          empty ? "flex flex-1 flex-col" : "pb-12 ui-tablet:pb-16 ui-desktop:pb-20",
        )}
      >
        <h1 className="sr-only">{query ? `“${query}”的搜索结果` : "搜索"}</h1>
        {/* 换了词、换了来源，焦点还在原处，读屏靠它知道结果变了 */}
        <p role="status" className="sr-only">
          {query &&
            `${kind ? `${KINDS[kind]}里` : ""}${found > 0 ? `找到 ${found} 条` : "没有找到"}`}
        </p>
        <div className="mx-auto flex w-full max-w-200 flex-col items-center gap-5 *:w-full ui-tablet:gap-6">
          <SearchForm {...search} query={query} placeholder="搜索文章、文档和帮助" />
          {query !== "" && total > 0 && (
            <>
              <Tabs
                label="按来源筛选"
                links={[
                  { label: "全部", count: total, href: kindHref(), current: !kind },
                  ...kinds.map((one) => ({
                    label: KINDS[one],
                    count: counts[one],
                    href: kindHref(one),
                    current: kind === one,
                  })),
                ]}
              />
              {hits.length > 0 ? (
                <Panel className="px-5 py-1 ui-tablet:px-8 ui-tablet:py-2">
                  <ul>
                    {hits.map((hit) => (
                      <Hit key={hit.href} {...hit} terms={terms} />
                    ))}
                  </ul>
                </Panel>
              ) : (
                <p className="py-10 text-center text-ui-lg text-ui-text-secondary">
                  {kind && `${KINDS[kind]}里没有找到，看看别的来源。`}
                </p>
              )}
              {/* 换了词、换了分类，就是另一份结果 */}
              <MoreButton key={`${kind}/${query}`} label="再看 10 条" more={more} onMore={onMore} />
            </>
          )}
        </div>
        {empty && (
          <div className="flex flex-1 flex-col justify-center gap-6 py-10 ui-tablet:pb-20">
            <PageState
              type="search"
              level={2}
              title={`没有找到“${query}”`}
              description="换一个更短的词，或者从下面的分类里找。"
              illustration={nothing.illustration}
              primary={{ label: "清空搜索", href: nothing.clearHref }}
            />
            <ChipGroup label="从分类里找" centered>
              {nothing.topics.map(({ label, href }) => (
                <Chip key={label} href={href}>
                  {label}
                </Chip>
              ))}
            </ChipGroup>
          </div>
        )}
      </div>
    </SitePage>
  );
}

const Hit = ({
  kind,
  title,
  href,
  excerpt,
  place,
  terms,
}: SearchHit & { terms: readonly string[] }) => (
  <li className="group/hit relative flex flex-col gap-2 border-ui-border-subtle py-5 not-first:border-t ui-tablet:py-6">
    <div className="flex items-center gap-2">
      <Tag tone={kind === "article" ? "neutral" : "brand"}>{KINDS[kind]}</Tag>
      <h2 className="min-w-0 text-ui-xl font-semibold wrap-anywhere text-ui-text-primary transition-colors duration-ui-fast group-hover/hit:text-ui-brand-text">
        {/* 整条都能点，手机上也点得准 */}
        <NavLink
          href={href}
          className="outline-none after:absolute after:-inset-x-3 after:inset-y-2 after:rounded-ui-xl focus-visible:after:outline-2 focus-visible:after:outline-ui-border-focus"
        >
          <Marked text={title} terms={terms} />
        </NavLink>
      </h2>
    </div>
    <p className="text-ui-md wrap-anywhere text-ui-text-secondary">
      <Marked text={excerpt} terms={terms} />
    </p>
    <p className="text-ui-sm text-ui-text-tertiary">{place.join(" / ")}</p>
  </li>
);

const Marked = ({ text, terms }: { text: string; terms: readonly string[] }) =>
  splitHits(text, terms).map(({ text: piece, hit }, index) =>
    hit ? (
      <mark key={index} className="bg-transparent text-ui-brand-text">
        {piece}
      </mark>
    ) : (
      piece
    ),
  );
