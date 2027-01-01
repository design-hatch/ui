import { useState } from "react";
import { wait } from "../../samples/fake-load";
import { POPULAR, RECENT, searchSample, suggestSample } from "../../samples/search";
import { soon } from "../../soon";
import type { Screens } from "../names";
import { SearchPage, type SearchPageProps } from "../search";

export const SEARCH: Screens<"搜索"> = {
  搜索_搜索前: ({ onBack }) => <Search onBack={onBack} />,
  搜索_输入中: ({ onBack }) => <Search onBack={onBack} startKeyword="徒步" />,
  搜索_有结果: ({ onBack }) => (
    <Search onBack={onBack} startKeyword="徒步" startResults={searchSample("徒步")} />
  ),
  搜索_没有结果: ({ onBack }) => (
    <Search
      onBack={onBack}
      startKeyword="徒步鞋垫哪家好"
      startResults={searchSample("徒步鞋垫哪家好")}
    />
  ),
};

function Search(props: Pick<SearchPageProps, "startKeyword" | "startResults" | "onBack">) {
  const [recent, setRecent] = useState(RECENT);
  return (
    <SearchPage
      {...props}
      recent={recent}
      onClearRecent={() => setRecent([])}
      popular={POPULAR}
      suggest={suggestSample}
      onSearch={async (keyword) => {
        // 刚搜过的排在最前面，只留最近几个
        setRecent((all) => [keyword, ...all.filter((word) => word !== keyword)].slice(0, 6));
        await wait(1000);
        return searchSample(keyword);
      }}
      onOpen={soon}
    />
  );
}
