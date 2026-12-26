import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import { type ImageSourcePropType, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FadeLayer } from "@/components/ui/fade-layer";
import { EllipsisIcon } from "@/components/ui/icons";
import { Image } from "@/components/ui/image";
import { PhotoCard } from "@/components/ui/photo-card";
import { Stat, StatGroup } from "@/components/ui/stat";
import { Tabs } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import type { Post } from "./home";

type ProfileTab = "updates" | "photos" | "saved";

const NAME = "小林";
const TABS: readonly { value: ProfileTab; label: string }[] = [
  { value: "updates", label: "动态" },
  { value: "photos", label: "相册" },
  { value: "saved", label: "收藏" },
];
const TAB_HEIGHT = 48;
/** 名字的下边：上边距 4、头像 80、间隔 8、名字 32 */
const NAME_BOTTOM = 124;

const UPDATES: readonly {
  image: ImageSourcePropType;
  title: string;
  text: string;
  time: string;
}[] = [
  {
    image: require("../../assets/photos/riverside.jpg"),
    title: "江边走了一整天",
    text: "冷是冷，风景真好。",
    time: "昨天 18:20",
  },
  {
    image: require("../../assets/photos/coffee-pastry.jpg"),
    title: "第一次烤成功的派",
    text: "外面脆，里面还是软的。",
    time: "12月20日",
  },
];

/** 设计稿没画“相册”和“收藏”，照片和内容取自其他页面 */
const PHOTOS: readonly { image: ImageSourcePropType; label: string }[] = [
  { image: require("../../assets/photos/riverside.jpg"), label: "江边的栏杆" },
  { image: require("../../assets/photos/coffee-pastry.jpg"), label: "咖啡和派" },
  { image: require("../../assets/photos/hill-trail.jpg"), label: "山间小路" },
  { image: require("../../assets/photos/evening-run.jpg"), label: "傍晚的江边" },
  { image: require("../../assets/photos/window-flowers.jpg"), label: "窗台上的花" },
];

/** 设计稿“详情_资料页”：往下滚时标签页停在顶部栏下面，标题换成名字 */
export function ProfilePage({
  saved,
  onBack,
  onMore,
  onMessage,
  onOpen,
}: {
  /** “收藏”里的内容 */
  saved: readonly Post[];
  onBack: () => void;
  onMore: () => void;
  onMessage: () => void;
  onOpen: () => void;
}) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [tab, setTab] = useState<ProfileTab>("updates");
  const [followed, setFollowed] = useState(false);
  // 标签页上面那一段多高，滚过它标签页就停住
  const [above, setAbove] = useState(0);
  const [viewport, setViewport] = useState(0);
  const away = useScrolled();
  const named = useScrolled(NAME_BOTTOM);
  const stuck = useScrolled(above - 1);

  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar
        title={named.scrolled ? NAME : undefined}
        // 标签页停住以后，影子换到它下面
        scrolled={away.scrolled && !stuck.scrolled}
        onBack={onBack}
        actions={[{ icon: EllipsisIcon, label: "更多", onPress: onMore }]}
      />
      <ScrollView
        ref={scroll}
        stickyHeaderIndices={[1]}
        onLayout={({ nativeEvent }) => setViewport(nativeEvent.layout.height)}
        onScroll={(event) => {
          away.onScroll(event);
          named.onScroll(event);
          stuck.onScroll(event);
        }}
      >
        <View
          onLayout={({ nativeEvent }) => setAbove(nativeEvent.layout.height)}
          className="gap-5 pb-3 pt-1"
          style={sides}
        >
          <View className="items-center gap-2">
            <Avatar name={NAME} size="xl" />
            <Text
              accessibilityRole="header"
              className="text-ui-3xl font-bold leading-8 text-ui-text-primary"
            >
              {NAME}
            </Text>
            <Text className="text-center text-ui-md text-ui-text-secondary">
              喜欢走路和做饭，周末多半在路上。
            </Text>
          </View>
          <StatGroup>
            <Stat label="关注" value="128" />
            <Stat label="粉丝" value={followed ? "2,047" : "2,046"} />
          </StatGroup>
          <View className="flex-row gap-3">
            <Button
              label={followed ? "已关注" : "关注"}
              status={followed ? "done" : "idle"}
              onPress={() => setFollowed(!followed)}
              className="flex-1"
            />
            <Button variant="elevated" label="发消息" onPress={onMessage} className="flex-1" />
          </View>
        </View>
        <View className="bg-ui-bg-page" style={useSides()}>
          <FadeLayer visible={stuck.scrolled} className="bg-ui-bg-page shadow-ui-sm" />
          <Tabs
            items={TABS}
            value={tab}
            onValueChange={(next) => {
              setTab(next);
              // 停住时切换，新的一页从头看起
              if (stuck.scrolled) scroll.current?.scrollTo({ y: above, animated: false });
            }}
          />
        </View>
        <View
          className="gap-3 pt-4"
          // 内容再少，标签页也能停到顶部栏下面
          style={{
            ...sides,
            minHeight: viewport - TAB_HEIGHT,
            paddingBottom: insets.bottom + 16,
          }}
        >
          {tab === "updates" &&
            UPDATES.map(({ text, time, ...item }) => (
              <PhotoCard
                key={item.title}
                {...item}
                description={text}
                meta={time}
                onPress={onOpen}
              />
            ))}
          {tab === "photos" && (
            <Grid>
              {PHOTOS.map(({ image, label }) => (
                <Image key={label} source={image} accessibilityLabel={label} ratio="1:1" />
              ))}
            </Grid>
          )}
          {tab === "saved" &&
            saved.map((post) => <PhotoCard key={post.title} {...post} onPress={onOpen} />)}
        </View>
      </ScrollView>
    </View>
  );
}

/** 一行三张 */
function Grid({ children }: { children: readonly ReactNode[] }) {
  return (
    <View className="-m-1 flex-row flex-wrap">
      {children.map((child, index) => (
        <View key={index} className="w-1/3 p-1">
          {child}
        </View>
      ))}
    </View>
  );
}
