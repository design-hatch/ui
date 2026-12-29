import { useState } from "react";
import { SearchField } from "@/components/ui/search-field";
import { White } from "../../row";
import { submitted, Surfaces } from "../../surfaces";

const ARTICLES = ["怎么重设密码", "邀请成员", "价格方案", "导出全部数据"];

export function SearchFieldDemo() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const found = ARTICLES.filter((title) => title.includes(text.trim()));
  return (
    <div className="flex flex-col gap-8">
      <Surfaces>
        {(on) => (
          <>
            <SearchField on={on} placeholder="搜索文章和帮助" />
            <SearchField on={on} placeholder="搜索文章和帮助" defaultValue="价格方案" />
            <SearchField on={on} placeholder="搜索文章和帮助" disabled />
            <SearchField on={on} size="xl" placeholder="搜索文章和帮助" />
            <SearchField on={on} size="xl" placeholder="搜索文章和帮助" defaultValue="价格方案" />
            <SearchField on={on} size="xl" placeholder="搜索文章和帮助" disabled />
          </>
        )}
      </Surfaces>
      <White>
        <div className="flex flex-col gap-6">
          <form
            role="search"
            className="flex max-w-180 flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setResult(submitted(event.currentTarget));
            }}
          >
            <SearchField on="panel" size="xl" name="q" placeholder="按回车或点按钮提交" />
            <output className="text-ui-sm text-ui-text-secondary">{result}</output>
          </form>
          <div className="flex max-w-90 flex-col gap-3">
            <SearchField on="panel" placeholder="边写边筛选" value={text} onValueChange={setText} />
            <ul className="text-ui-lg text-ui-text-primary">
              {found.map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
          </div>
        </div>
      </White>
    </div>
  );
}
