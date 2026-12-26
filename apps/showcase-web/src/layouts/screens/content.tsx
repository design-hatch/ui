import { useLocation, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import noResult from "../../assets/illustrations/no-result.png";
import { ARTICLES, articlesOn, CATEGORIES } from "../../samples/content/articles";
import { EARLIER, RECENT } from "../../samples/content/changelog";
import { DOCS_GROUPS, INVITE_DOC } from "../../samples/content/docs";
import { HELP_QUESTIONS, POPULAR, SUPPORT, TOPICS } from "../../samples/content/help";
import { PRIVACY, TERMS } from "../../samples/content/legal";
import { searchSite, termsOf } from "../../samples/content/search";
import { MONTHLY, NEWS } from "../../samples/content/subscribe";
import { WEEKLY_MEETING } from "../../samples/content/weekly-meeting";
import { entriesAt, SHORT_FOOTER } from "../../samples/site";
import { Article } from "../article";
import { ArticleList } from "../article-list";
import { Changelog } from "../changelog";
import { Docs } from "../docs";
import { looksLikeEmail } from "../form-check";
import { HelpCenter } from "../help-center";
import { Legal } from "../legal";
import type { Screens } from "../names";
import { type SearchKind, SiteSearch } from "../site-search";
import { wait } from "./use-go";

/** 订阅。浏览器只看有没有 @，填 name@example 能看到没订上的样子 */
const subscribe = async (email: string) => {
  await wait();
  return looksLikeEmail(email) ? undefined : "邮箱格式不完整，请检查后重试";
};

const monthly = { ...MONTHLY, form: { ...MONTHLY.form, onSubscribe: subscribe } };

/** 网址里的查询。路由会把 page=2 读成数字，搜的词也可能正好是数字，都先当成字 */
const useQuery = () => {
  const search: Record<string, unknown> = useLocation({ select: (location) => location.search });
  return (name: string) => (search[name] === undefined ? undefined : String(search[name]));
};

const withQuery = (path: string, query: Record<string, string | undefined>) => {
  const written = Object.entries(query).filter((pair): pair is [string, string] => !!pair[1]);
  return written.length > 0 ? `${path}?${new URLSearchParams(written)}` : path;
};

const searchHref = (q: string, kind?: SearchKind) => withQuery("/search", { q, kind });

/** 填了词按回车，换到结果页 */
const useSearch = () => {
  const go = useNavigate();
  return {
    action: "/search",
    onSearch: (q: string) =>
      void go({ to: "/layout/$name", params: { name: "内容_站内搜索" }, search: { q } as never }),
  };
};

function ArticleListScreen() {
  const query = useQuery();
  const wanted = query("category");
  const category = CATEGORIES.find((name) => name === wanted);
  const page = Math.max(1, Math.trunc(Number(query("page"))) || 1);
  return (
    <ArticleList
      categories={[
        { label: "全部", href: "/blog", selected: !category },
        ...CATEGORIES.map((name) => ({
          label: name,
          href: withQuery("/blog", { category: name }),
          selected: name === category,
        })),
      ]}
      {...articlesOn(category, page)}
      page={page}
      pageHref={(to) => withQuery("/blog", { category, page: to > 1 ? String(to) : undefined })}
      subscribe={monthly}
    />
  );
}

function ChangelogScreen() {
  const [all, setAll] = useState(false);
  return (
    <Changelog
      items={all ? [...RECENT, ...EARLIER] : RECENT}
      more={!all}
      onMore={async () => {
        await wait();
        setAll(true);
      }}
      subscribe={{ ...NEWS, onSubscribe: subscribe }}
    />
  );
}

const HelpCenterScreen = () => (
  <HelpCenter
    search={useSearch()}
    popular={POPULAR.map((label) => ({ label, href: searchHref(label) }))}
    topics={TOPICS}
    questions={HELP_QUESTIONS}
    support={SUPPORT}
  />
);

const KINDS: readonly SearchKind[] = ["help", "docs", "article"];

/** example 是直接打开时搜的词，网址里没有写 */
export function SiteSearchScreen({ example }: { example: string }) {
  const read = useQuery();
  const query = read("q") ?? example;
  const wanted = read("kind");
  const kind = KINDS.find((one) => one === wanted);
  const { hits, counts } = searchSite(query);
  const own = kind ? hits.filter((hit) => hit.kind === kind) : hits;
  /** 看到第几条，换了词或分类从头开始 */
  const list = `${kind}/${query}`;
  const [seen, setSeen] = useState({ list, count: 5 });
  const count = seen.list === list ? seen.count : 5;
  return (
    <SiteSearch
      footer={SHORT_FOOTER}
      search={useSearch()}
      query={query}
      terms={termsOf(query)}
      kind={kind}
      counts={counts}
      kindHref={(to) => searchHref(query, to)}
      hits={own.slice(0, count)}
      more={own.length > count}
      onMore={async () => {
        await wait();
        setSeen({ list, count: count + 10 });
      }}
      nothing={{
        illustration: <img src={noResult} alt="" />,
        // 只写 /search 会回到示例的那个词
        clearHref: "/search?q=",
        topics: [
          { label: "文档", href: "/help/documents" },
          { label: "日程", href: "/help/calendar" },
          { label: "付费", href: "/help/billing" },
          { label: "账号", href: "/help/account" },
        ],
      }}
    />
  );
}

/** 内容和法律 */
export const CONTENT = {
  内容_文章列表: () => <ArticleListScreen />,
  内容_文章详情: () => (
    <Article
      article={WEEKLY_MEETING}
      list={{ label: "全部文章", href: "/blog" }}
      prev={ARTICLES[2]}
      next={ARTICLES[4]}
      related={ARTICLES.slice(4)}
      subscribe={monthly}
    />
  ),
  内容_文档: () => (
    <Docs
      header={{ entries: entriesAt("文档") }}
      footer={SHORT_FOOTER}
      groups={DOCS_GROUPS}
      {...INVITE_DOC}
      onFeedback={wait}
    />
  ),
  内容_更新日志: () => <ChangelogScreen />,
  内容_帮助中心: () => <HelpCenterScreen />,
  内容_站内搜索: () => <SiteSearchScreen example="邀请成员" />,
  法律_隐私政策: () => <Legal document={PRIVACY} />,
  法律_服务条款: () => <Legal document={TERMS} />,
} satisfies Screens;
