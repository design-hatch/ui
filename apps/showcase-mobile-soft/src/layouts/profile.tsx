import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import { type ImageSourcePropType, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Button } from "@ui/mobile-soft/button";
import { FadeLayer } from "@ui/mobile-soft/fade-layer";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { EllipsisIcon } from "@ui/mobile-soft/icons";
import { Image } from "@ui/mobile-soft/image";
import { PhotoCard } from "../components/photo-card";
import { Stat, StatGroup } from "@ui/mobile-soft/stat";
import { Tabs } from "@ui/mobile-soft/tabs";
import { Text } from "@ui/mobile-soft/text";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import type { Post } from "./home";

type ProfileTab = "updates" | "photos" | "saved";

export type ProfilePerson = {
  name: string;
  bio: string;
  /** 关注了多少人 */
  following: number;
  /** 有多少人关注。在这一页点了关注，显示的数会加一 */
  followers: number;
};
export type ProfileUpdate = {
  image: ImageSourcePropType;
  title: string;
  text: string;
  time: string;
};
export type ProfilePhoto = { image: ImageSourcePropType; label: string };

const TABS: readonly { value: ProfileTab; label: string }[] = [
  { value: "updates", label: "动态" },
  { value: "photos", label: "相册" },
  { value: "saved", label: "收藏" },
];
const TAB_HEIGHT = 48;
/** 名字的下边：上边距 4、头像 80、间隔 8、名字 32 */
const NAME_BOTTOM = 124;

/** 每三位加一个逗号，例如 2,046 */
const grouped = (count: number) => String(count).replace(/\B(?=(\d{3})+$)/g, ",");

/** 设计稿“详情_资料页”：往下滚时标签页停在顶部栏下面，标题换成名字 */
export function ProfilePage({
  person,
  updates,
  photos,
  saved,
  onBack,
  onMore,
  onMessage,
  onOpen,
}: {
  person: ProfilePerson;
  /** “动态”里的内容 */
  updates: readonly ProfileUpdate[];
  /** “相册”里的照片 */
  photos: readonly ProfilePhoto[];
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
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        title={named.scrolled ? person.name : undefined}
        // 标签页停住以后，影子换到它下面
        scrolled={away.scrolled && !stuck.scrolled}
        leading={<TopBarBack onPress={onBack} />}
        trailing={<IconButton icon={EllipsisIcon} label="更多" onPress={onMore} />}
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
            <Avatar name={person.name} size="xl" />
            <Text
              accessibilityRole="header"
              className="text-soft-3xl font-bold leading-8 text-soft-text-primary"
            >
              {person.name}
            </Text>
            <Text className="text-center text-soft-md text-soft-text-secondary">{person.bio}</Text>
          </View>
          <StatGroup>
            <Stat label="关注" value={grouped(person.following)} />
            <Stat label="粉丝" value={grouped(person.followers + (followed ? 1 : 0))} />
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
        <View className="bg-soft-bg-page" style={useSides()}>
          <FadeLayer visible={stuck.scrolled} className="bg-soft-bg-page shadow-soft-sm" />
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
            updates.map(({ text, time, ...item }) => (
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
              {photos.map(({ image, label }) => (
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
