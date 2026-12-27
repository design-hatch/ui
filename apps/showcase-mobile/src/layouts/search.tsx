import { type ReactNode, useEffect, useRef, useState } from "react";
import { type ImageSourcePropType, Keyboard, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chip } from "@/components/ui/chip";
import { FlatList } from "@/components/ui/flat-list";
import { SearchIcon, TrashIcon } from "@/components/ui/icons";
import { useColor } from "@/components/ui/lib";
import { ListGroup, ListItem } from "@/components/ui/list";
import { PageState } from "@/components/ui/page-state";
import { PhotoItem } from "@/components/ui/photo-item";
import { RowActions } from "@/components/ui/row-actions";
import { SectionHeader } from "@/components/ui/section-header";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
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
    <View className={view === "results" ? "flex-1 bg-ui-bg-surface" : "flex-1 bg-ui-bg-page"}>
      <TopBar
        variant="search"
        surface={view === "results"}
        scrolled={scrolled}
        onBack={onBack}
        search={{
          value: keyword,
          placeholder: "搜索活动、文章和地点",
          autoFocus: startResults === undefined,
          onChangeText: (text) => {
            reset();
            setKeyword(text);
          },
          onFocus: () => {
            reset();
            setFocused(true);
          },
          onBlur: () => setFocused(false),
          onSubmitEditing: () => void search(keyword),
        }}
      >
        {view === "results" && (
          <Tabs
            items={TABS}
            value={tab}
            onValueChange={(next) => {
              reset();
              setTab(next);
            }}
          />
        )}
      </TopBar>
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
            divider="inset-image"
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
    <ListGroup divider="inset-icon">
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
          <SkeletonBlock className="h-3.5 w-16 rounded-ui-sm" />
        </View>
        {ROWS.map(([title, description, meta]) => (
          <View key={title} className="h-26 flex-row items-center gap-3">
            <SkeletonBlock className="h-18 w-18 rounded-ui-lg" />
            <View className="flex-1 gap-2.5">
              <SkeletonBlock className={`h-4 rounded-ui-sm ${title}`} />
              <SkeletonBlock className={`h-3 rounded-ui-sm ${description}`} />
              <SkeletonBlock className={`h-2.5 rounded-ui-sm ${meta}`} />
            </View>
          </View>
        ))}
      </SkeletonGroup>
    </View>
  );
}

export const RECENT: readonly string[] = ["徒步路线", "烤面包", "手冲咖啡"];

export const POPULAR: readonly string[] = [
  "周末去哪儿",
  "家常菜",
  "亲子活动",
  "养花新手",
  "江边市集",
  "旧物改造",
];

const HIKING = ["徒步路线", "徒步鞋怎么选", "徒步新手准备", "徒步小队", "徒步地图"];

/** 输入时的建议：示例只认识这几个词 */
export const suggestSample = (keyword: string) =>
  [...new Set([...HIKING, ...RECENT, ...POPULAR])].filter((word) => word.includes(keyword));

/** words 是标题里没有、但也能搜到它的词 */
const SAMPLES: readonly (SearchResult & { words: readonly string[] })[] = [
  {
    image: require("../../assets/photos/hill-trail.jpg"),
    title: "周末徒步路线",
    tag: "文章",
    description: "全程 8 公里，适合新手。",
    meta: "2 小时前",
    words: HIKING,
  },
  {
    image: require("../../assets/photos/river-morning.jpg"),
    title: "周末徒步：滨江到青山",
    tag: "活动",
    description: "滨江公园东门集合，还剩 4 个名额",
    meta: "12月26日 08:30",
    words: [...HIKING, "周末去哪儿"],
  },
  {
    image: require("../../assets/photos/riverside.jpg"),
    title: "滨江步道",
    tag: "地点",
    description: "4.8 分，步行 25 分钟",
    meta: "全天开放",
    words: [...HIKING, "周末去哪儿"],
  },
  {
    image: require("../../assets/photos/hiking-gear.jpg"),
    title: "第一次徒步带什么",
    tag: "文章",
    description: "一张清单，照着装包就行。",
    meta: "12月19日",
    words: HIKING,
  },
  {
    image: require("../../assets/photos/baked-bread.jpg"),
    title: "一小时学会烤面包",
    tag: "文章",
    description: "材料都能在超市买到，不用厨师机。",
    meta: "12月21日",
    words: ["家常菜"],
  },
  {
    image: require("../../assets/photos/pour-over-coffee.jpg"),
    title: "手冲咖啡入门",
    tag: "文章",
    description: "从选豆到冲泡，一次讲清。",
    meta: "12月18日",
    words: [],
  },
  {
    image: require("../../assets/photos/winter-market.jpg"),
    title: "江边的冬日市集",
    tag: "活动",
    description: "滨江公园南门，步行 6 分钟",
    meta: "12月26日 09:00",
    words: ["江边市集", "周末去哪儿"],
  },
  {
    image: require("../../assets/photos/pottery-wheel.jpg"),
    title: "亲子陶艺体验",
    tag: "活动",
    description: "社区活动中心，步行 9 分钟",
    meta: "12月26日 14:00",
    words: ["亲子活动"],
  },
  {
    image: require("../../assets/photos/window-flowers.jpg"),
    title: "冬天的窗台植物",
    tag: "文章",
    description: "六种耐寒又好养的绿植。",
    meta: "昨天",
    words: ["养花新手"],
  },
  {
    image: require("../../assets/photos/jar-lamp.jpg"),
    title: "旧物改造小课堂",
    tag: "文章",
    description: "把玻璃罐变成一盏夜灯。",
    meta: "12月15日",
    words: [],
  },
];

/** 在示例里查。搜“徒步”的数量照抄设计稿，其余的有几条是几条 */
export function searchSample(keyword: string): SearchResults {
  const items = SAMPLES.filter(
    ({ title, words }) => title.includes(keyword) || words.some((word) => word.includes(keyword)),
  );
  const of = (tag: string) => items.filter((item) => item.tag === tag);
  const many = keyword === "徒步";
  return {
    all: { total: many ? 24 : items.length, items },
    article: { total: many ? 15 : of("文章").length, items: of("文章") },
    place: { total: many ? 4 : of("地点").length, items: of("地点") },
  };
}
