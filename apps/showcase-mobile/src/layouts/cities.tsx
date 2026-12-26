import { type ComponentRef, useMemo, useRef, useState } from "react";
import { type SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlatList, type FlatListSection } from "@/components/ui/flat-list";
import { IndexBar } from "@/components/ui/index-bar";
import { ListItem } from "@/components/ui/list";
import { PageState } from "@/components/ui/page-state";
import { SearchField } from "@/components/ui/search-field";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import { SearchXIcon } from "../sample-icons";

export type City = { name: string; pinyin: string };

/** 按拼音排好，一行一个首字母。E 和 F 照抄设计稿，其余的设计稿没画 */
export const CITIES: readonly City[] = [
  "安康 ankang，安庆 anqing，鞍山 anshan，安阳 anyang",
  "保定 baoding，包头 baotou，北海 beihai，北京 beijing",
  "长春 changchun，长沙 changsha，常州 changzhou，成都 chengdu，重庆 chongqing",
  "大理 dali，大连 dalian，德阳 deyang，东莞 dongguan",
  "鄂尔多斯 eerduosi，恩施 enshi，鄂州 ezhou",
  "防城港 fangchenggang，佛山 foshan，抚顺 fushun，阜新 fuxin，阜阳 fuyang，福州 fuzhou",
  "赣州 ganzhou，广州 guangzhou，桂林 guilin，贵阳 guiyang",
  "哈尔滨 haerbin，海口 haikou，杭州 hangzhou，合肥 hefei，黄山 huangshan",
  "嘉兴 jiaxing，吉林 jilin，济南 jinan，金华 jinhua",
  "开封 kaifeng，昆明 kunming",
  "兰州 lanzhou，拉萨 lasa，丽江 lijiang，洛阳 luoyang",
  "马鞍山 maanshan，茂名 maoming，绵阳 mianyang",
  "南昌 nanchang，南京 nanjing，南宁 nanning，宁波 ningbo",
  "攀枝花 panzhihua，平顶山 pingdingshan，莆田 putian",
  "青岛 qingdao，秦皇岛 qinhuangdao，泉州 quanzhou",
  "日喀则 rikaze，日照 rizhao",
  "三亚 sanya，上海 shanghai，沈阳 shenyang，深圳 shenzhen，苏州 suzhou",
  "太原 taiyuan，唐山 tangshan，天津 tianjin",
  "潍坊 weifang，温州 wenzhou，武汉 wuhan，乌鲁木齐 wulumuqi，无锡 wuxi",
  "厦门 xiamen，西安 xian，西宁 xining，徐州 xuzhou",
  "扬州 yangzhou，烟台 yantai，宜昌 yichang，银川 yinchuan",
  "张家界 zhangjiajie，湛江 zhanjiang，郑州 zhengzhou，珠海 zhuhai，遵义 zunyi",
].flatMap((line) =>
  line.split("，").map((text) => {
    const [name = "", pinyin = ""] = text.split(" ");
    return { name, pinyin };
  }),
);

type List = ComponentRef<typeof SectionList<City, FlatListSection<City>>>;

/** 单行的列表项都是 56 高，跳到很远的一组要靠它 */
const ROW = 56;

function groupByLetter(cities: readonly City[]) {
  const groups = new Map<string, City[]>();
  for (const city of cities) {
    const letter = city.pinyin.charAt(0).toUpperCase();
    const group = groups.get(letter);
    if (group) group.push(city);
    else groups.set(letter, [city]);
  }
  return [...groups].map(([title, data]) => ({ title, data }));
}

export type CitiesPageProps = {
  /** 按拼音排好 */
  cities: readonly City[];
  /** 打开时停在这个字母，并且像正按着索引条一样把它放大 */
  startLetter?: string;
  onBack?: () => void;
  onSelect: (city: City) => void;
};

/** 设计稿“列表 · 字母索引”：按拼音分组的长列表，右边按住索引条跳到某一组 */
export function CitiesPage({ cities, startLetter, onBack, onSelect }: CitiesPageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const all = useScrolled();
  const found = useScrolled();
  const list = useRef<List>(null);
  const groups = useMemo(() => groupByLetter(cities), [cities]);
  const letters = groups.map(({ title }) => title);
  const [current, setCurrent] = useState(startLetter ?? letters[0]);
  // 一开始放大的字母，一滚动列表就收起来
  const [held, setHeld] = useState(startLetter !== undefined);

  const [keyword, setKeyword] = useState("");
  const query = keyword.trim().toLowerCase();
  const searching = query !== "";
  const results = cities.filter(
    ({ name, pinyin }) => name.includes(query) || pinyin.includes(query),
  );

  const startAt = startLetter === undefined ? 0 : letters.indexOf(startLetter);
  const row = (city: City) => (
    <ListItem title={city.name} trailing={null} onPress={() => onSelect(city)} />
  );
  return (
    <View className="flex-1 bg-ui-bg-surface">
      <TopBar
        surface
        title="选择城市"
        scrolled={searching ? found.scrolled : all.scrolled}
        onBack={onBack}
      >
        <SearchField
          sunken
          value={keyword}
          onChangeText={setKeyword}
          placeholder="搜索城市或拼音"
          className="mx-4 mb-2 mt-1"
        />
      </TopBar>
      <View className="flex-1">
        <View
          className="flex-1"
          // 搜索结果盖在上面，读屏跳过下面这张
          accessibilityElementsHidden={searching}
          importantForAccessibility={searching ? "no-hide-descendants" : "auto"}
        >
          <FlatList
            ref={list}
            sections={groups}
            keyExtractor={({ name }) => name}
            itemHeight={ROW}
            stickyTitles
            // 前面每一组都有标题、几个城市和一个空的结尾
            initialScrollIndex={groups
              .slice(0, startAt)
              .reduce((count, { data }) => count + data.length + 2, 0)}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            onScroll={all.onScroll}
            onScrollBeginDrag={() => setHeld(false)}
            viewabilityConfig={{ itemVisiblePercentThreshold: 1 }}
            onViewableItemsChanged={({ viewableItems: [first] }) => {
              if (first?.section.title) setCurrent(first.section.title);
            }}
            contentContainerStyle={{ paddingRight: 32, paddingBottom: insets.bottom }}
            renderItem={({ item }) => row(item)}
          />
          {/* 索引条在安全区以上居中 */}
          <View
            pointerEvents="box-none"
            // 靠着内容的右边，不靠屏幕的右边
            style={{ right: sides.paddingRight, bottom: insets.bottom }}
            className="absolute left-0 top-0"
          >
            <IndexBar
              key={String(held)}
              defaultDragging={held}
              letters={letters}
              value={current}
              onValueChange={(letter) => {
                setCurrent(letter);
                list.current?.scrollToLocation({
                  sectionIndex: letters.indexOf(letter),
                  itemIndex: 0,
                  animated: false,
                });
              }}
            />
          </View>
        </View>
        {searching && (
          <View className="absolute inset-0">
            <FlatList
              data={results}
              keyExtractor={({ name }) => name}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              onScroll={found.onScroll}
              ListEmptyComponent={
                <PageState
                  type="empty"
                  icon={SearchXIcon}
                  title="没有找到这个城市"
                  message="检查一下有没有写错，也可以用拼音搜索。"
                />
              }
              contentContainerStyle={{ paddingBottom: insets.bottom }}
              renderItem={({ item }) => row(item)}
            />
          </View>
        )}
      </View>
    </View>
  );
}
