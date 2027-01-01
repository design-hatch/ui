import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import { type ImageSourcePropType, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { ActionSheet, ActionSheetItem } from "@ui/mobile-soft/action-sheet";
import { formatDay } from "@ui/base-native/date";
import { IconButton } from "@ui/mobile-soft/icon-button";
import {
  CheckIcon,
  ChevronRightIcon,
  CircleXIcon,
  EllipsisIcon,
  MapPinIcon,
} from "@ui/mobile-soft/icons";
import { ImageFill } from "@ui/mobile-soft/image-fill";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { PhotoItem } from "../components/photo-item";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { Tag, type TagTone } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { TextButton } from "@ui/mobile-soft/text-button";
import { Button } from "@ui/mobile-soft/button";
import { InfoActionBar } from "../components/action-bars";
import {
  BookmarkFilledIcon,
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
  related: readonly {
    image: ImageSourcePropType;
    title: string;
    tag: string;
    description: string;
    meta: string;
  }[];
};

/** 正文里能点开的几处 */
export type ActivityEntry = "time" | "place" | "people" | "comments" | "related";

export type ActivityDetailPageProps = {
  activity: Activity;
  /** 一共有几条评论 */
  comments: number;
  /** 已经收藏 */
  saved?: boolean;
  /** 报了哪天的名。没报名不传 */
  joinedOn?: Date;
  /** 打开时就停在最下面，对照“已滚动”用 */
  startAtEnd?: boolean;
  /** 滚到哪里记在外面。页面换了地方重新打开时从这里接着看，例如手机展开、合上 */
  position?: RefObject<number>;
  /** 封面图还铺在状态栏后面，那里要用白字 */
  onCoverChange: (covered: boolean) => void;
  /** 和列表并排时不传，没有返回 */
  onBack?: () => void;
  onSignUp: () => void;
  /** 没取消成就返回原因，写在对话框里；成功什么都不返回 */
  onCancelSignUp: () => Outcome;
  onViewTicket: () => void;
  onShare: () => void;
  /** 收藏，已经收藏的就取消 */
  onSave: () => void;
  onOpen: (entry: ActivityEntry) => void;
  /** 今天是哪天，不是今年的日期要写年份。不传就用手机上的 */
  today?: Date;
};

/** 设计稿“详情”：图文详情的未滚动、已滚动、已报名 */
export function ActivityDetailPage({
  activity,
  comments,
  saved = false,
  joinedOn,
  startAtEnd = false,
  position,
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
  const sides = useSides(16);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // 只在打开时用一次
  const start = useRef(position?.current ?? 0);
  const [sheet, setSheet] = useState<"more" | "joined">();
  const [canceling, setCanceling] = useState(false);
  // 正文的上边碰到顶部栏时，图就算滚走了
  const { scrolled, onScroll } = useScrolled(COVER - OVERLAP - insets.top - 56);
  // iPhone Duo 的时间在右上角，位置更低，图还没滚完就露在正文上了
  const side = insets.top === 0 ? insets.right : 0;
  const beside = useScrolled(COVER - OVERLAP - side * 1.5);
  const covered = side > 0 ? !beside.scrolled : !scrolled;
  useEffect(() => onCoverChange(covered), [covered, onCoverChange]);
  const joined = joinedOn !== undefined;
  const [day = "", weekday = ""] = formatDay(joinedOn ?? activity.day, today).split(" ");
  const actions = [
    { icon: Share2Icon, label: "分享", onPress: onShare },
    saved
      ? { icon: BookmarkFilledIcon, label: "取消收藏", onPress: onSave }
      : { icon: BookmarkIcon, label: "收藏", onPress: onSave },
  ];

  return (
    <View className="flex-1 bg-soft-bg-page">
      <ScrollView
        ref={scroll}
        onScroll={(event) => {
          onScroll(event);
          beside.onScroll(event);
          if (position) position.current = event.nativeEvent.contentOffset.y;
        }}
        onContentSizeChange={() => {
          if (startAtEnd) scroll.current?.scrollToEnd({ animated: false });
          else if (start.current > 0)
            scroll.current?.scrollTo({ y: start.current, animated: false });
          start.current = 0;
        }}
        // 封面图要铺到屏幕最上边
        contentInsetAdjustmentBehavior="never"
      >
        <View style={{ height: COVER }}>
          <ImageFill source={activity.image} />
          <CoverShade />
        </View>
        <View
          className="gap-6 rounded-t-soft-3xl bg-soft-bg-page pt-5"
          // 底下多留一份：操作栏的圆角也盖住一截正文
          style={{ ...sides, marginTop: -OVERLAP, paddingBottom: OVERLAP * 2 }}
        >
          <View className="gap-3">
            <View className="flex-row flex-wrap gap-2">
              {activity.tags.map((tag) => (
                <Tag key={tag.label} {...tag} />
              ))}
            </View>
            <Text className="text-soft-3xl font-bold leading-8 text-soft-text-primary">
              {activity.title}
            </Text>
            <ListGroup divider={50}>
              <ListItem
                icon={CalendarIcon}
                title={`${day} ${weekday} ${activity.time}`}
                description={activity.duration}
                onPress={() => onOpen("time")}
              />
              <ListItem
                icon={MapPinIcon}
                title={activity.place}
                description={activity.distance}
                onPress={() => onOpen("place")}
              />
              <ListItem
                icon={UsersIcon}
                title={`${activity.people + (joined ? 1 : 0)} 人已报名`}
                description={`${joined ? "你、" : ""}${activity.friends}等，点开看全部`}
                onPress={() => onOpen("people")}
              />
            </ListGroup>
          </View>
          <View className="gap-1">
            <SectionHeader title="活动介绍" />
            <Text className="text-soft-lg leading-[27px] text-soft-text-primary">
              {activity.intro}
            </Text>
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
              value={String(comments)}
              onPress={() => onOpen("comments")}
            />
          </ListGroup>
          <View className="gap-3">
            <SectionHeader
              title="相关活动"
              trailing={
                <TextButton
                  tone="secondary"
                  weight="regular"
                  trailingIcon={ChevronRightIcon}
                  label="全部"
                  onPress={() => onOpen("related")}
                />
              }
            />
            <ListGroup divider={100}>
              {activity.related.map((item) => (
                <PhotoItem key={item.title} {...item} onPress={() => onOpen("related")} />
              ))}
            </ListGroup>
          </View>
        </View>
      </ScrollView>

      {scrolled ? (
        <TopBar
          title={activity.title}
          scrolled
          leading={onBack && <TopBarBack onPress={onBack} />}
          trailing={<IconButton icon={EllipsisIcon} onPress={() => setSheet("more")} />}
          className="absolute inset-x-0 top-0"
        />
      ) : (
        <TopBar
          surface="image"
          leading={onBack && <TopBarBack onPress={onBack} />}
          trailing={actions.map((action) => (
            <IconButton key={action.label} {...action} />
          ))}
          className="absolute inset-x-0 top-0"
        />
      )}
      <InfoActionBar
        title={joined ? `${weekday}见` : activity.price}
        description={joined ? `${activity.time} 集合` : `还剩 ${activity.seats} 个名额`}
        primary={
          joined
            ? {
                label: "已报名",
                variant: "secondary",
                icon: CheckIcon,
                onPress: () => setSheet("joined"),
              }
            : { label: "报名参加", onPress: onSignUp }
        }
        // 往上叠一截，圆角外面露出的才是正文
        className="-mt-6"
      />

      <ActionSheet
        visible={sheet === "more"}
        onClose={() => setSheet(undefined)}
        footer={<Button variant="secondary" label="取消" onPress={() => setSheet(undefined)} />}
      >
        {actions.map((item) => (
          <ActionSheetItem key={item.label} {...item} />
        ))}
      </ActionSheet>
      <ActionSheet
        visible={sheet === "joined"}
        onClose={() => setSheet(undefined)}
        title={activity.title}
        message={`${day} ${activity.time}，${activity.place}`}
        footer={<Button variant="secondary" label="取消" onPress={() => setSheet(undefined)} />}
      >
        <ActionSheetItem icon={TicketIcon} label="查看凭证" onPress={onViewTicket} />
        <ActionSheetItem
          icon={CircleXIcon}
          label="取消报名"
          onPress={() => setCanceling(true)}
          danger
        />
      </ActionSheet>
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
      <Text className="flex-1 text-soft-lg text-soft-text-primary">{text}</Text>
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
  const { width } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const color = useColor("bg-media-overlay");
  // 安全区的下边正好暗到一半。iPhone Duo 展开后时间在右上角，上面没有安全区，按右边的宽来算
  const height = (insets.top || insets.right) * 2;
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
