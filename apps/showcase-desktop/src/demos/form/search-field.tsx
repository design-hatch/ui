import { useState } from "react";
import { SearchField } from "@ui/desktop/search-field";

const SEARCH_FIELD_CITIES = ["北京", "上海", "广州", "深圳", "杭州", "成都"];

export function SearchFieldDemo() {
  const [text, setText] = useState("");
  const found = SEARCH_FIELD_CITIES.filter((city) => city.includes(text.trim()));
  return (
    <>
      <div className="flex flex-wrap gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        <SearchField className="w-60" placeholder="搜索" shortcut="mod+f" />
        <SearchField className="w-60" placeholder="搜索" defaultValue="项目资料" />
        <SearchField className="w-60" placeholder="搜索" shortcut="mod+g" disabled />
        <SearchField className="w-60" placeholder="搜索" defaultValue="项目资料" disabled />
      </div>
      <div className="flex flex-wrap gap-4 px-6">
        <SearchField className="w-60" placeholder="搜索" shortcut="mod+shift+f" />
        <SearchField className="w-60" placeholder="搜索" defaultValue="项目资料" />
        <SearchField className="w-60" placeholder="搜索" shortcut="mod+g" disabled />
      </div>
      <div className="flex w-72 flex-col gap-3 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        <SearchField placeholder="搜索城市" value={text} onValueChange={setText} />
        <ul className="flex flex-col gap-1 text-ui-sm">
          {found.map((city) => (
            <li key={city}>{city}</li>
          ))}
          {found.length === 0 && <li className="text-ui-text-secondary">没有找到“{text}”</li>}
        </ul>
      </div>
    </>
  );
}
