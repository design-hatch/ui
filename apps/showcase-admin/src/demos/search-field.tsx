import { useState } from "react";
import { SearchField } from "@/components/ui/search-field";
import { Row } from "../row";

export function SearchFieldDemo() {
  const [text, setText] = useState("");
  const [searched, setSearched] = useState("");
  const [jump, setJump] = useState("");
  return (
    <>
      <Row label="停顿后搜索">
        <SearchField
          placeholder="搜索名称或编号"
          value={text}
          onValueChange={setText}
          onSearch={setSearched}
          className="w-60"
        />
        <span className="text-ui-sm text-ui-text-secondary">
          {searched ? `搜了“${searched}”` : "还没有搜"}
        </span>
      </Row>
      <Row label="快捷键">
        <SearchField
          placeholder="搜索或跳转"
          value={jump}
          onValueChange={setJump}
          shortcut="mod+k"
          className="w-60"
        />
      </Row>
      <Row label="状态">
        <SearchField
          placeholder="搜索名称或编号"
          value="报表"
          onValueChange={() => {}}
          loading
          className="w-60"
        />
        <SearchField
          placeholder="搜索名称或编号"
          value=""
          onValueChange={() => {}}
          disabled
          className="w-60"
        />
      </Row>
    </>
  );
}
