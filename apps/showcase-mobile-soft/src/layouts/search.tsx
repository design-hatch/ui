import { type ReactNode, useEffect, useRef, useState } from "react";
import { type ImageSourcePropType, Keyboard, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chip } from "@ui/mobile-soft/chip";
import { FlatList } from "@ui/mobile-soft/flat-list";
import { SearchIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { PageState } from "@ui/mobile-soft/page-state";
import { PhotoItem } from "../components/photo-item";
import { RowActions } from "@ui/base-native/row-actions";
import { SearchField } from "@ui/mobile-soft/search-field";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { SkeletonBlock, SkeletonGroup } from "@ui/mobile-soft/skeleton";
import { Tabs } from "@ui/mobile-soft/tabs";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { ArrowUpLeftIcon, SearchXIcon } from "../sample-icons";
import { LoadFailed } from "./load-failed";

export type SearchResult = {
  image: ImageSourcePropType;
  title: string;
  tag: string;
  description: string;
  meta: string;
};

const TABS = [
  { value: "all", label: "全部" },
  { value: "article", label: "文章" },
  { value: "place", label: "地点" },
] as const;
export type SearchTab = (typeof TABS)[number]["value"];

/** 每个标签页里一共有几个结果，和先拿到的几条 */
export type SearchResults = Record<SearchTab, { total: number; items: readonly SearchResult[] }>;

export type SearchPageProps = {
  /** 最近搜过的，没有就不显示这一块 */
  recent: readonly string[];
  onClearRecent: () => void;
  /** 大家在搜 */
  popular: readonly string[];
  /** 输入时的建议，每输一个字更新一次 */
  suggest: (keyword: string) => readonly string[];
  /** 没搜成功就抛出错误 */
  onSearch: (keyword: string) => Promise<SearchResults>;
  /** 没搜成功是因为没有网络 */
  offline?: boolean;
  /** 打开时已经写好的字 */
  startKeyword?: string;
  /** 打开时已经搜完的结果，不传就停在输入 */
  startResults?: SearchResults;
  onBack?: () => void;
  onOpen: (result: SearchResult) => void;
};

/** 设计稿“搜索”：搜索前、输入中、有结果、没有结果，是同一页的四个状态 */
export function SearchPage({
  recent,
  onClearRecent,
  popular,
  suggest,
  onSearch,
  offline,
  startKeyword = "",
  startResults,
  onBack,
  onOpen,
}: SearchPageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll, reset } = useScrolled();
  const [keyword, setKeyword] = useState(startKeyword);
  const [focused, setFocused] = useState(false);
  /** 搜的是哪个词，和它的结果；还没到就是空的 */
  const [searched, setSearched] = useState(startResults && startKeyword);
  const [results, setResults] = useState(startResults);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<SearchTab>("all");

  // 等结果时又搜了别的，先前那次的结果就不要了
  const latest = useRef(0);
  useEffect(
    () => () => {
      latest.current += 1;
    },
    [],
  );
  const search = async (text: string) => {
    const query = text.trim();
    if (query === "") return;
    Keyboard.dismiss();
    reset();
    setFocused(false);
    setKeyword(query);
    setSearched(query);
    setResults(undefined);
    setFailed(false);
    setTab("all");
    await load(query);
  };
  /** 返回搜成功没有 */
  const load = async (query: string) => {
    latest.current += 1;
    const turn = latest.current;
    const found = await onSearch(query).catch(() => undefined);
    if (turn !== latest.current) return true;
    setResults(found);
    setFailed(found === undefined);
    return found !== undefined;
  };

  const typed = keyword.trim();
  const view =
    typed === ""
      ? "before"
      : focused || typed !== searched
        ? "typing"
        : failed
          ? "failed"
          : results?.all.total === 0
            ? "none"
            : "results";
  const words = (title: string, all: readonly string[], onClear?: () => void) => (
    <Words title={title} words={all} onClear={onClear} onPress={(word) => void search(word)} />
  );
  // 键盘开着时，点标签和建议一次就生效；往下拖收起键盘
  const scroller = {
    onScroll,
    keyboardShouldPersistTaps: "handled",
    keyboardDismissMode: "on-drag",
  } as const;

  return (
    <View className={view === "results" ? "flex-1 bg-soft-bg-surface" : "flex-1 bg-soft-bg-page"}>
      <TopBar
        surface={view === "results" ? "surface" : undefined}
        scrolled={scrolled}
        leading={onBack && <TopBarBack onPress={onBack} />}
        title={
          <SearchField
            cancelable={!onBack}
            value={keyword}
            placeholder="搜索活动、文章和地点"
            autoFocus={startResults === undefined}
            onChangeText={(text) => {
              reset();
              setKeyword(text);
            }}
            onFocus={() => {
              reset();
              setFocused(true);
            }}
            onBlur={() => setFocused(false)}
            onSubmitEditing={() => void search(keyword)}
          />
        }
        footer={
          view === "results" && (
            <Tabs
              items={TABS}
              value={tab}
              onValueChange={(next) => {
                reset();
                setTab(next);
              }}
            />
          )
        }
      />
      {view === "before" && (
        <ScrollView
          {...scroller}
          contentContainerStyle={{
            ...sides,
            gap: 24,
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
          }}
        >
          {recent.length > 0 && words("最近搜索", recent, onClearRecent)}
          {words("大家在搜", popular)}
        </ScrollView>
      )}
      {view === "typing" && (
        <ScrollView
          {...scroller}
          contentContainerStyle={{
            paddingTop: 8,
            ...sides,
            paddingBottom: insets.bottom + 16,
          }}
        >
          <Suggestions
            words={suggest(typed)}
            onPress={(word) => void search(word)}
            onFill={setKeyword}
          />
        </ScrollView>
      )}
      {view === "results" &&
        (results ? (
          <FlatList
            // 换标签页时从头看
            key={tab}
            {...scroller}
            sections={[{ title: `${results[tab].total} 个结果`, data: results[tab].items }]}
            keyExtractor={(result) => result.title}
            divider={100}
            renderItem={({ item }) => <PhotoItem {...item} onPress={() => onOpen(item)} />}
            contentContainerStyle={{ paddingBottom: insets.bottom }}
          />
        ) : (
          <ResultsSkeleton />
        ))}
      {view === "failed" && <LoadFailed offline={offline} onRetry={() => load(typed)} />}
      {view === "none" && (
        <ScrollView
          {...scroller}
          contentContainerStyle={{
            ...sides,
            gap: 24,
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
          }}
        >
          <PageState
            type="empty"
            icon={SearchXIcon}
            title="没有找到相关内容"
            message={`没有和“${searched}”有关的结果。换个说法，或者用更短的词试试。`}
          />
          {words("大家在搜", popular)}
        </ScrollView>
      )}
    </View>
  );
}

/** 一组可以直接搜的词 */
function Words({
  title,
  words,
  onClear,
  onPress,
}: {
  title: string;
  words: readonly string[];
  onClear?: () => void;
  onPress: (word: string) => void;
}) {
  return (
    <View className="gap-3">
      <SectionHeader
        title={title}
        action={onClear && { icon: TrashIcon, label: `清空${title}`, onPress: onClear }}
      />
      <View className="flex-row flex-wrap gap-2">
        {words.map((word) => (
          <Chip key={word} label={word} onPress={() => onPress(word)} />
        ))}
      </View>
    </View>
  );
}

/** 输入时的建议：点一条就去搜，点右边的箭头只填进搜索框，接着往下写 */
function Suggestions({
  words,
  onPress,
  onFill,
}: {
  words: readonly string[];
  onPress: (word: string) => void;
  onFill: (word: string) => void;
}): ReactNode {
  const color = useColor("text-tertiary");
  if (words.length === 0) return null;
  return (
    <ListGroup divider={50}>
      {words.map((word) => (
        // 整行念成一句，读屏不单独停在右边的箭头上，它做的事放进这一行的操作里
        <RowActions
          key={word}
          actions={[{ name: "fill", label: "填进搜索框", onPress: () => onFill(word) }]}
        >
          <ListItem
            icon={SearchIcon}
            title={word}
            trailing={
              // 图标是 20，点按区域扩大到 48
              <Pressable
                accessible={false}
                importantForAccessibility="no"
                hitSlop={14}
                onPress={() => onFill(word)}
              >
                <ArrowUpLeftIcon size={20} color={color} />
              </Pressable>
            }
            onPress={() => onPress(word)}
          />
        </RowActions>
      ))}
    </ListGroup>
  );
}

/** 标题、说明、时间的宽度，长短不一才像真的内容 */
const ROWS = [
  ["w-30", "w-45", "w-16"],
  ["w-45", "w-55", "w-25"],
  ["w-20", "w-40", "w-14"],
  ["w-35", "w-50", "w-16"],
] as const;

/** 形状和结果一致：一行“几个结果”，加几条图文 */
function ResultsSkeleton() {
  return (
    <View style={useSides(16)}>
      <SkeletonGroup>
        <View className="h-10 justify-end pb-1">
          <SkeletonBlock className="h-3.5 w-16 rounded-soft-sm" />
        </View>
        {ROWS.map(([title, description, meta]) => (
          <View key={title} className="h-26 flex-row items-center gap-3">
            <SkeletonBlock className="h-18 w-18 rounded-soft-lg" />
            <View className="flex-1 gap-2.5">
              <SkeletonBlock className={`h-4 rounded-soft-sm ${title}`} />
              <SkeletonBlock className={`h-3 rounded-soft-sm ${description}`} />
              <SkeletonBlock className={`h-2.5 rounded-soft-sm ${meta}`} />
            </View>
          </View>
        ))}
      </SkeletonGroup>
    </View>
  );
}
