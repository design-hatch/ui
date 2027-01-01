import { ListFilter, SlidersHorizontal } from "lucide-react";
import { type ReactNode, type RefObject, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { DateField } from "@ui/admin/date-field";
import { FilterBuilder, type FilterQuery } from "@ui/admin/filter-builder";
import { addRule, filledRules } from "@ui/admin/filter-rules";
import { cx } from "@ui/admin/lib";
import { MultiSelect } from "@ui/admin/multi-select";
import { Popover } from "@ui/admin/popover";
import { SearchField } from "@ui/admin/search-field";
import { TableToolbar } from "@ui/admin/table-toolbar";
import { type ContentFields, isBasic } from "./filter-fields";
import {
  applyQuery,
  conditionCount,
  type ContentFilter,
  panelCount,
  pickedOf,
  type Query,
  rangeOf,
  toQuery,
  withPicked,
  withRange,
} from "./content-filter";
import { ContentFilterBar } from "./content-filter-bar";
import { ContentPhoneFilter } from "./content-phone-filter";
import { useScreen } from "./use-screen";

export type ContentToolbarProps = {
  filter: ContentFilter;
  onChange: (change: (filter: ContentFilter) => ContentFilter) => void;
  fields: ContentFields;
  /** 只留搜索和一个“筛选”按钮，条件都在面板里加。卡片用它，右边要放视图切换 */
  compact?: boolean;
  /** 打开时就展开着哪一个 */
  opened?: "status" | "more";
  /**
   * 照这份条件能筛出多少条。传了的，手机上改用占满整屏的筛选页，写在它的按钮上，右边的 actions 收起来；
   * 筛选页里是内容的那几个字段，别的数据不传
   */
  countOf?: (filter: ContentFilter) => number;
  /** 点了“保存为视图”。面板里的条件已经应用 */
  onSaveView: () => void;
  /** 右边管表格的几个按钮 */
  actions: ReactNode;
  /** 指向搜索框 */
  ref: RefObject<HTMLInputElement | null>;
};

/**
 * 工具带：搜索、常用筛选、“更多筛选”面板，下面一行是已经生效的条件。几处改的是同一份。
 * 平板上日期收进面板；手机上只留搜索和“筛选”，点开占满整屏
 */
export function ContentToolbar({
  filter,
  onChange,
  fields,
  compact = false,
  opened,
  countOf,
  onSaveView,
  actions,
  ref,
}: ContentToolbarProps) {
  const screen = useScreen();
  const narrow = screen === "phone";
  const phone = narrow && countOf !== undefined;
  const search = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => search.current as HTMLInputElement);
  /** 搜索框里的字，停顿以后才写进 filter。外面换掉了关键词，例如换了视图，就跟着换 */
  const [typed, setTyped] = useState({ text: filter.keyword, applied: filter.keyword });
  if (typed.applied !== filter.keyword) setTyped({ text: filter.keyword, applied: filter.keyword });

  const [panel, setPanel] = useState(opened === "more");
  const [draft, setDraft] = useState<Query>(() => toQuery(filter));
  /** 手机的筛选页里正在改的。和 draft 是一回事，只是手机上不分面板里外 */
  const [phoneDraft, setPhoneDraft] = useState(filter);
  /** 面板从哪一份改起：里面没列出来的几条照它算 */
  const [base, setBase] = useState(filter);
  const filterButton = useRef<HTMLButtonElement>(null);
  /** 面板里从哪些条件改起 */
  const start = (from: ContentFilter) => {
    const query = toQuery(from);
    // 一条都没有时先放一条空的，不用再点一次“添加条件”
    setDraft(query.rules.length > 0 ? query : { match: "all", rules: addRule(fields.all, []) });
    setPhoneDraft(from);
    setBase(from);
  };
  const openPanel = () => {
    start(filter);
    setPanel(true);
  };
  // 开着的时候窗口变宽变窄，换成另一种面板，改到一半的带过去
  const [wasPhone, setWasPhone] = useState(phone);
  if (wasPhone !== phone) {
    setWasPhone(phone);
    if (panel) start(phone ? applyQuery(base, filledRules(fields.all, draft)) : phoneDraft);
  }
  const apply = (query: FilterQuery) => {
    onChange(({ keyword }) => applyQuery({ ...base, keyword }, query));
    setPanel(false);
  };

  const count = phone
    ? conditionCount(filter)
    : compact
      ? toQuery(filter).rules.length
      : // 平板上没有日期框，按时间筛的也算在面板里
        panelCount(filter, (rule) => isBasic(rule) && (screen === "desktop" || !isDate(rule)));
  const statuses = pickedOf(filter, "status");
  const toolbar = (
    <TableToolbar variant={phone ? "plain" : "full"} actions={!narrow && actions}>
      <SearchField
        ref={search}
        placeholder="搜索名称或编号"
        value={typed.text}
        onValueChange={(text) => setTyped({ text, applied: filter.keyword })}
        onSearch={(keyword) => {
          setTyped({ text: keyword, applied: keyword });
          onChange((before) => ({ ...before, keyword }));
        }}
        // 平时宽 240，1280 宽的屏上收短一些，免得“更多筛选”掉到第二行
        className="min-w-40 flex-1 md:max-w-60"
      />
      {!compact && !phone && (
        <>
          <MultiSelect
            variant="filter"
            label="状态"
            searchable
            options={fields.statuses}
            value={statuses}
            onValueChange={(values) => onChange((before) => withPicked(before, "status", values))}
            defaultOpen={opened === "status"}
            // 两个都写得下
            className={statuses.length === 2 ? "w-42" : "w-34"}
          />
          <MultiSelect
            variant="filter"
            label="部门"
            searchable
            options={fields.departments}
            value={pickedOf(filter, "department")}
            onValueChange={(values) =>
              onChange((before) => withPicked(before, "department", values))
            }
            className={pickedOf(filter, "department").length === 2 ? "w-42" : "w-34"}
          />
          <DateField
            type="range"
            presets={fields.ranges}
            value={rangeOf(filter, "updated")}
            onValueChange={(range) => onChange((before) => withRange(before, "updated", range))}
            clearable
            aria-label="更新时间"
            className="w-63 max-xl:hidden"
          />
        </>
      )}
      {phone ? (
        <Button ref={filterButton} variant="outline" icon={ListFilter} onClick={openPanel}>
          筛选{count > 0 && ` ${count}`}
        </Button>
      ) : (
        <Popover
          width="auto"
          align="start"
          aria-label="筛选"
          open={panel}
          onOpenChange={(open) => (open ? openPanel() : setPanel(false))}
          trigger={
            <Button variant="outline" icon={compact ? ListFilter : SlidersHorizontal}>
              {compact ? "筛选" : "更多筛选"}
              {count > 0 && ` ${count}`}
            </Button>
          }
        >
          <FilterBuilder
            title="筛选"
            fields={fields.all}
            value={draft}
            onValueChange={setDraft}
            onApply={apply}
            onSaveView={(query) => {
              apply(query);
              onSaveView();
            }}
          />
        </Popover>
      )}
      {/* 手机上和左边的排在一起，放不下时换到下一行 */}
      {narrow && !phone && <div className="flex items-center gap-2">{actions}</div>}
      <ContentFilterBar
        filter={filter}
        onChange={onChange}
        fields={fields}
        onOpenPanel={openPanel}
        focusWhenEmpty={search}
        phone={phone}
      />
    </TableToolbar>
  );
  return (
    <>
      {/* 外面这一层一直在，窗口变宽变窄时搜索框里的字和焦点都不丢 */}
      <div className={cx(countOf && "max-md:px-4 max-md:pt-2.75 max-md:pb-3")}>{toolbar}</div>
      <ContentPhoneFilter
        open={phone && panel}
        onClose={() => setPanel(false)}
        draft={phoneDraft}
        onDraftChange={setPhoneDraft}
        onApply={() => {
          onChange((before) => ({ ...phoneDraft, keyword: before.keyword }));
          setPanel(false);
        }}
        // 关键词要停顿以后才写进 filter，这里按搜索框里的算，不然和点下去看到的对不上
        count={phone ? countOf({ ...phoneDraft, keyword: typed.text }) : 0}
        fields={fields}
        focusAfterClose={filterButton}
      />
    </>
  );
}

const isDate = ({ field }: { field: string }) => field === "updated";
