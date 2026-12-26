import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  type ImageSourcePropType,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { ActionSheet } from "@/components/ui/action-sheet";
import { BottomBar } from "@/components/ui/bottom-bar";
import { formatDay } from "@/components/ui/date";
import { CircleXIcon, EllipsisIcon, MapPinIcon } from "@/components/ui/icons";
import { ImageFill } from "@/components/ui/image-fill";
import { type IconComponent, useColor } from "@/components/ui/lib";
import { ListGroup, ListItem } from "@/components/ui/list";
import { PhotoItem } from "@/components/ui/photo-item";
import { SectionHeader } from "@/components/ui/section-header";
import { Tag, type TagTone } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import {
  BookmarkIcon,
  CalendarIcon,
  MessageIcon,
  Share2Icon,
  TicketIcon,
  UsersIcon,
} from "../sample-icons";
import type { Outcome } from "./attempt";
import { ConfirmDialog } from "./confirm-dialog";

const COVER = 320;
/** 正文盖住封面图下边这么多，露出圆角 */
const OVERLAP = 24;

export type Activity = {
  image: ImageSourcePropType;
  title: string;
  tags: readonly { label: string; tone: TagTone }[];
  /** 例如“免费”“¥68” */
  price: string;
  day: Date;
  /** 集合时间，例如“08:30” */
  time: string;
  duration: string;
  place: string;
  distance: string;
  /** 已经报名的人数，不算自己 */
  people: number;
  /** 报名的人里先说到的几个，例如“小林、阿月” */
  friends: string;
  seats: number;
  intro: string;
  bring: readonly { icon: IconComponent; text: string }[];
  comments: number;
  related: readonly {
    image: ImageSourcePropType;
    title: string;
    tag: string;
    description: string;
    meta: string;
  }[];
};

export type ActivityDetailPageProps = {
  activity: Activity;
  /** 报了哪天的名。没报名不传 */
  joinedOn?: Date;
  /** 打开时就停在最下面，对照“已滚动”用 */
  startAtEnd?: boolean;
  /** 封面图还铺在状态栏后面，那里要用白字 */
  onCoverChange: (covered: boolean) => void;
  onBack: () => void;
  onSignUp: () => void;
  /** 没取消成就返回原因，写在对话框里；成功什么都不返回 */
  onCancelSignUp: () => Outcome;
  onViewTicket: () => void;
  onShare: () => void;
  onSave: () => void;
  /** 点时间、地点、报名的人、评论和相关活动 */
  onOpen: () => void;
  /** 今天是哪天，不是今年的日期要写年份。不传就用手机上的 */
  today?: Date;
};

/** 设计稿“详情”：图文详情的未滚动、已滚动、已报名 */
export function ActivityDetailPage({
  activity,
  joinedOn,
  startAtEnd = false,
  onCoverChange,
  onBack,
  onSignUp,
  onCancelSignUp,
  onViewTicket,
  onShare,
  onSave,
  onOpen,
  today,
}: ActivityDetailPageProps) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [sheet, setSheet] = useState<"more" | "joined">();
  const [canceling, setCanceling] = useState(false);
  // 正文的上边碰到顶部栏时，图就算滚走了
  const { scrolled, onScroll } = useScrolled(COVER - OVERLAP - insets.top - 56);
  useEffect(() => onCoverChange(!scrolled), [scrolled, onCoverChange]);
  const joined = joinedOn !== undefined;
  const [day = "", weekday = ""] = formatDay(joinedOn ?? activity.day, today).split(" ");

  return (
    <View className="flex-1 bg-ui-bg-page">
      <ScrollView
        ref={scroll}
        onScroll={onScroll}
        onContentSizeChange={
          startAtEnd ? () => scroll.current?.scrollToEnd({ animated: false }) : undefined
        }
        // 封面图要铺到屏幕最上边
        contentInsetAdjustmentBehavior="never"
      >
        <View style={{ height: COVER }}>
          <ImageFill source={activity.image} />
          <CoverShade />
        </View>
        <View
          className="gap-6 rounded-t-ui-3xl bg-ui-bg-page px-4 pt-5"
          // 底下多留一份：操作栏的圆角也盖住一截正文
          style={{ marginTop: -OVERLAP, paddingBottom: OVERLAP * 2 }}
        >
          <View className="gap-3">
            <View className="flex-row flex-wrap gap-2">
              {activity.tags.map((tag) => (
                <Tag key={tag.label} {...tag} />
              ))}
            </View>
            <Text
              accessibilityRole="header"
              className="text-ui-3xl font-bold leading-8 text-ui-text-primary"
            >
              {activity.title}
            </Text>
            <ListGroup divider="inset-icon">
              <ListItem
                icon={CalendarIcon}
                title={`${day} ${weekday} ${activity.time}`}
                description={activity.duration}
                onPress={onOpen}
              />
              <ListItem
                icon={MapPinIcon}
                title={activity.place}
                description={activity.distance}
                onPress={onOpen}
              />
              <ListItem
                icon={UsersIcon}
                title={`${activity.people + (joined ? 1 : 0)} 人已报名`}
                description={`${joined ? "你、" : ""}${activity.friends}等，点开看全部`}
                onPress={onOpen}
              />
            </ListGroup>
          </View>
          <View className="gap-1">
            <SectionHeader title="活动介绍" />
            <Text className="text-ui-lg leading-[27px] text-ui-text-primary">{activity.intro}</Text>
          </View>
          <View className="gap-3">
            <SectionHeader title="需要带什么" />
            {activity.bring.map((item) => (
              <BringRow key={item.text} {...item} />
            ))}
          </View>
          <ListGroup>
            <ListItem
              icon={MessageIcon}
              title="评论"
              value={String(activity.comments)}
              onPress={onOpen}
            />
          </ListGroup>
          <View className="gap-3">
            <SectionHeader title="相关活动" action={{ label: "全部", onPress: onOpen }} />
            <ListGroup divider="inset-image">
              {activity.related.map((item) => (
                <PhotoItem key={item.title} {...item} onPress={onOpen} />
              ))}
            </ListGroup>
          </View>
        </View>
      </ScrollView>

      {scrolled ? (
        <TopBar
          title={activity.title}
          scrolled
          onBack={onBack}
          actions={[{ icon: EllipsisIcon, label: "更多", onPress: () => setSheet("more") }]}
          className="absolute inset-x-0 top-0"
        />
      ) : (
        <TopBar
          variant="cover"
          onBack={onBack}
          actions={[
            { icon: Share2Icon, label: "分享", onPress: onShare },
            { icon: BookmarkIcon, label: "收藏", onPress: onSave },
          ]}
          className="absolute inset-x-0 top-0"
        />
      )}
      <BottomBar
        variant="info"
        title={joined ? `${weekday}见` : activity.price}
        description={joined ? `${activity.time} 集合` : `还剩 ${activity.seats} 个名额`}
        primary={
          joined
            ? { label: "已报名", status: "done", onPress: () => setSheet("joined") }
            : { label: "报名参加", onPress: onSignUp }
        }
        // 往上叠一截，圆角外面露出的才是正文
        className="-mt-6"
      />

      <ActionSheet
        visible={sheet === "more"}
        onClose={() => setSheet(undefined)}
        items={[
          { icon: Share2Icon, label: "分享", onPress: onShare },
          { icon: BookmarkIcon, label: "收藏", onPress: onSave },
        ]}
      />
      <ActionSheet
        visible={sheet === "joined"}
        onClose={() => setSheet(undefined)}
        title={activity.title}
        message={`${day} ${activity.time}，${activity.place}`}
        items={[
          { icon: TicketIcon, label: "查看凭证", onPress: onViewTicket },
          {
            icon: CircleXIcon,
            label: "取消报名",
            onPress: () => setCanceling(true),
            danger: true,
          },
        ]}
      />
      <ConfirmDialog
        visible={canceling}
        title="取消这次报名？"
        message="名额会让给别人，之后有空位还能再报。"
        action="取消报名"
        cancel="先不取消"
        onCancel={() => setCanceling(false)}
        onConfirm={async () => {
          const failure = await onCancelSignUp();
          if (failure === undefined) setCanceling(false);
          return failure;
        }}
      />
    </View>
  );
}

function BringRow({ icon: Icon, text }: Activity["bring"][number]) {
  const color = useColor("text-secondary");
  return (
    <View className="flex-row items-center gap-3">
      <Icon size={20} color={color} />
      <Text className="flex-1 text-ui-lg text-ui-text-primary">{text}</Text>
    </View>
  );
}

/** 从上到下的浓淡，照着设计稿里模糊 44 的色块取的点 */
const SHADE = [
  [0, 0.8],
  [0.25, 0.7],
  [0.5, 0.4],
  [0.75, 0.1],
  [1, 0],
] as const;

/** 顶部压暗：封面图的上部盖一条渐隐的深色，状态栏上的字才看得清 */
function CoverShade() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const color = useColor("bg-media-overlay");
  // 安全区的下边正好暗到一半
  const height = insets.top * 2;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="cover-shade" x1={0} y1={0} x2={0} y2={1}>
            {SHADE.map(([offset, opacity]) => (
              <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#cover-shade)" />
      </Svg>
    </View>
  );
}
