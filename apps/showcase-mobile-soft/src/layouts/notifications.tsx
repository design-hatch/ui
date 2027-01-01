import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Banner } from "@ui/mobile-soft/banner";
import { Badge } from "@ui/mobile-soft/badge";
import { FlatList } from "@ui/mobile-soft/flat-list";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { ListRow } from "@ui/mobile-soft/list";
import { Text } from "@ui/mobile-soft/text";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { TextButton } from "@ui/mobile-soft/text-button";
import { CalendarClockIcon, CheckCheckIcon, HeadsetIcon, ShieldCheckIcon } from "../sample-icons";
import { Initial } from "./list-leading";

type Notice = {
  title: string;
  description: string;
  time: string;
} & ({ avatar: string; icon?: undefined } | { icon: IconComponent; avatar?: undefined });

const SECTIONS: readonly { title: string; data: readonly Notice[] }[] = [
  {
    title: "今天",
    data: [
      {
        icon: CalendarClockIcon,
        title: "集合时间改到 8:00",
        description: "周末徒步：滨江到青山",
        time: "14:20",
      },
      { avatar: "陈", title: "老陈回复了你", description: "谢谢，那我报名了。", time: "11:05" },
      {
        icon: ShieldCheckIcon,
        title: "你的举报已处理",
        description: "那条评论已经删除",
        time: "09:30",
      },
    ],
  },
  {
    title: "更早",
    data: [
      {
        avatar: "月",
        title: "阿月等 3 人赞了你",
        description: "慢慢走，大约 3 小时",
        time: "昨天",
      },
      {
        icon: HeadsetIcon,
        title: "客服回复了你的反馈",
        description: "下个版本会修好",
        time: "12月21日",
      },
    ],
  },
];
const UNREAD = ["集合时间改到 8:00", "老陈回复了你"];

/** 设计稿“互动_通知”：没看过的带红点，点开就消失 */
export function NotificationsPage({
  allowed = false,
  onBack,
  onAllow,
  onOpen,
}: {
  /** 手机给了通知权限。没给时才显示横幅 */
  allowed?: boolean;
  onBack: () => void;
  /** 去系统设置里打开通知 */
  onAllow: () => void;
  onOpen: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { scrolled, onScroll } = useScrolled();
  const [unread, setUnread] = useState<readonly string[]>(UNREAD);
  const [closed, setClosed] = useState(false);
  return (
    <View className="flex-1 bg-soft-bg-surface">
      <TopBar
        surface="surface"
        title="通知"
        scrolled={scrolled}
        leading={<TopBarBack onPress={onBack} />}
        trailing={
          <IconButton
            icon={CheckCheckIcon}
            disabled={unread.length === 0}
            onPress={() => setUnread([])}
          />
        }
      />
      <FlatList
        sections={SECTIONS}
        divider={68}
        keyExtractor={({ title }) => title}
        onScroll={onScroll}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 8 }}
        ListHeaderComponent={
          <Banner
            title="手机没有打开通知"
            message="活动时间有变化时，可能来不及看到。"
            actions={<TextButton tone="info" weight="semibold" label="去打开" onPress={onAllow} />}
            visible={!allowed && !closed}
            onClose={() => setClosed(true)}
            className="mx-4"
          />
        }
        renderItem={({ item }) => (
          <NoticeRow
            notice={item}
            unread={unread.includes(item.title)}
            onPress={() => {
              setUnread(unread.filter((title) => title !== item.title));
              onOpen();
            }}
          />
        )}
      />
    </View>
  );
}

/** 右边是时间，没看过的标题加粗、时间后面带红点 */
function NoticeRow({
  notice: { icon, avatar, title, description, time },
  unread,
  onPress,
}: {
  notice: Notice;
  unread: boolean;
  onPress: () => void;
}) {
  return (
    <ListRow
      leading={icon ? <IconBase icon={icon} /> : <Initial text={avatar} />}
      trailing={
        <>
          <Text
            numberOfLines={1}
            className="max-w-[50%] shrink text-soft-md text-soft-text-secondary"
          >
            {time}
          </Text>
          {unread && <Badge />}
        </>
      }
      tall
      onPress={onPress}
    >
      <Text
        numberOfLines={1}
        className={`text-soft-lg text-soft-text-primary ${unread ? "font-semibold" : ""}`}
      >
        {title}
      </Text>
      <Text numberOfLines={1} className="text-soft-sm text-soft-text-secondary">
        {description}
      </Text>
    </ListRow>
  );
}

/** 图标和头像放在同一组里时垫一个圆底，和头像一样大 */
function IconBase({ icon: Icon }: { icon: IconComponent }) {
  const color = useColor("text-secondary");
  return (
    <View className="h-10 w-10 items-center justify-center rounded-soft-full bg-soft-bg-sunken">
      <Icon size={22} color={color} />
    </View>
  );
}
