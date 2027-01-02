import { useState } from "react";
import { Button } from "@ui/admin/button";
import { Field } from "@ui/admin/field";
import { MultiSelect } from "@ui/admin/multi-select";
import { Slider } from "@ui/admin/slider";
import { Row } from "../../row";

const GROUPS = ["设计", "研发", "产品", "运营", "客服", "财务"].map((label) => ({
  value: label,
  label,
}));
const MEMBERS = [
  {
    label: "产品部",
    options: ["张明", "李雨桐", "王一诺", "赵子轩", "陈思远", "刘若溪"].map((label) => ({
      value: label,
      label,
      ...(label === "陈思远" && { description: "已停用", disabled: true }),
    })),
  },
  {
    label: "运营部",
    options: ["黄俊杰", "周雅琪", "吴佳怡", "徐浩然", "孙梓涵", "Alexandra Constantinou"].map(
      (label) => ({ value: label, label }),
    ),
  },
];

export function MultiSelectDemo() {
  const [groups, setGroups] = useState<string[]>([]);
  const [many, setMany] = useState(["设计", "研发", "产品", "运营", "客服"]);
  const [members, setMembers] = useState(["陈思远", "张明", "Alexandra Constantinou"]);
  const [filter, setFilter] = useState<string[]>([]);
  const [width, setWidth] = useState(248);
  const [required, setRequired] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  return (
    <>
      <Row label="未选、已选">
        <MultiSelect
          aria-label="小组"
          options={GROUPS}
          value={groups}
          onValueChange={setGroups}
          className="w-62"
        />
        <MultiSelect
          aria-label="小组"
          options={GROUPS}
          value={many}
          onValueChange={setMany}
          clearable
          className="w-62"
        />
      </Row>
      <Row label="分组、搜索">
        <MultiSelect
          aria-label="成员"
          placeholder="选择成员"
          options={MEMBERS}
          value={members}
          onValueChange={setMembers}
          clearable
          className="w-75"
        />
      </Row>
      <Row label="筛选用，点确定才生效">
        <MultiSelect
          variant="filter"
          label="小组"
          options={GROUPS}
          value={filter}
          onValueChange={setFilter}
          className="w-40"
        />
        <MultiSelect
          variant="filter"
          label="成员"
          searchable
          options={MEMBERS}
          value={members}
          onValueChange={setMembers}
          className="w-40"
        />
      </Row>
      <Row label="手机上的表单和筛选页里">
        <MultiSelect
          size="lg"
          aria-label="小组"
          options={GROUPS}
          value={groups}
          onValueChange={setGroups}
          className="w-80"
        />
        <MultiSelect
          size="lg"
          variant="filter"
          aria-label="小组"
          placeholder="全部小组"
          options={GROUPS}
          value={filter}
          onValueChange={setFilter}
          className="w-80"
        />
      </Row>
      <Row label="宽度变化">
        <div className="w-60">
          <Slider aria-label="宽度" min={80} max={480} value={width} onValueChange={setWidth} />
        </div>
        <div style={{ width }}>
          <MultiSelect
            aria-label="小组"
            options={GROUPS}
            value={many}
            onValueChange={setMany}
            clearable
          />
        </div>
      </Row>
      <Row label="表单项里">
        <Field
          label="可见范围"
          required
          description="选中的小组能看到这份内容"
          {...(tried && required.length === 0 && { error: "请至少选择一个小组" })}
          className="w-75"
        >
          <MultiSelect options={GROUPS} value={required} onValueChange={setRequired} />
        </Field>
        <Button variant="outline" onClick={() => setTried(true)}>
          提交
        </Button>
        <Field label="所属小组" disabled className="w-75">
          <MultiSelect options={GROUPS} value={many} onValueChange={setMany} />
        </Field>
      </Row>
      <Row label="状态">
        <MultiSelect
          aria-label="正在读取"
          options={[]}
          value={[]}
          onValueChange={() => {}}
          loading
          className="w-62"
        />
        <MultiSelect
          aria-label="错误"
          options={GROUPS}
          value={many.slice(0, 2)}
          onValueChange={setMany}
          error
          className="w-62"
        />
        <MultiSelect
          aria-label="禁用"
          options={GROUPS}
          value={many}
          onValueChange={setMany}
          disabled
          className="w-62"
        />
      </Row>
    </>
  );
}
