import type { ReactNode } from "react";
import { type ImageSourcePropType, Pressable, View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Collapse } from "@ui/mobile-soft/collapse";
import { ChevronRightIcon, HeartFilledIcon, HeartIcon } from "@ui/mobile-soft/icons";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { usePressable } from "@ui/base-native/pressable";
import { useRowActions } from "@ui/base-native/row-actions";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";

/** 收着的时候露出几条回复 */
const SHOWN = 2;

export type CommentReply = { id: string; name: string; text: string };

export type CommentItemProps = {
  /** 已经拿到的回复。先露出两条，其余的展开才显示 */
  replies?: readonly CommentReply[];
  /** 一共几条回复，默认是 replies 的条数。还没全拿到时要传 */
  replyCount?: number;
  /** 展开全部回复 */
  expanded?: boolean;
  /** 点“查看全部”：取回其余的回复，再把 expanded 改成 true；也可以打开新页面 */
  onExpand?: () => void;
  testID?: string;
} & (
  | {
      state?: "sent";
      name: string;
      avatar?: ImageSourcePropType;
      text: string;
      /** 例如“昨天 18:20” */
      time: string;
      /** 内容的作者自己写的，名称旁边加标签“作者”。叫法不同就传文字，例如“发起人” */
      author?: boolean | string;
      liked?: boolean;
      /** 几个人赞过，0 不显示 */
      likes?: number;
      onLike?: () => void;
      /** 点文字和点“回复”都调用 */
      onReply?: () => void;
    }
  | {
      /** 没发出去 */
      state: "failed";
      name: string;
      avatar?: ImageSourcePropType;
      text: string;
      author?: boolean | string;
      onResend: () => void;
    }
  /** 已删除，下面的回复照样显示 */
  | { state: "deleted" }
);

/** 只用来看的部分：点按穿过去，由垫在下面的整条接住；读屏也由整条念 */
const VISUAL = {
  pointerEvents: "none",
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
} as const;

/**
 * 评论项 CommentItem：点文字回复，长按的操作用 ContextMenu 包在外面。
 * 自己没有底色，放进 FlatList，中间用 inset-media 的分割线
 */
export function CommentItem(props: CommentItemProps) {
  const { testID } = props;

  if (props.state === "deleted") {
    return (
      <View testID={testID} className="flex-row gap-3 p-4">
        <Whole label="这条评论已删除" />
        <View {...VISUAL}>
          <Avatar />
        </View>
        <View pointerEvents="box-none" className="flex-1 gap-2">
          <View {...VISUAL} className="min-h-10 justify-center">
            <Text className="text-soft-lg text-soft-text-secondary">这条评论已删除</Text>
          </View>
          <Replies {...props} />
        </View>
      </View>
    );
  }

  const { name, avatar, text } = props;
  const author = props.author === true ? "作者" : props.author;
  const failed = props.state === "failed";
  const spoken = [name, author, text, failed ? "没发出去" : props.time];
  return (
    <View testID={testID} className="flex-row gap-3 p-4">
      <Whole
        label={spoken.filter(Boolean).join("，")}
        onPress={failed ? undefined : props.onReply}
      />
      <View {...VISUAL}>
        <Avatar name={name} image={avatar} />
      </View>
      <View pointerEvents="box-none" className="flex-1 gap-2">
        <View pointerEvents="box-none" className="gap-1">
          <View pointerEvents="box-none" className="flex-row items-center gap-2">
            <View {...VISUAL} className="flex-1 flex-row items-center gap-2">
              <Text
                numberOfLines={1}
                className="shrink text-soft-md font-soft-medium text-soft-text-secondary"
              >
                {name}
              </Text>
              {author && <Tag label={author} tone="brand" />}
            </View>
            {!failed && <Like liked={props.liked} likes={props.likes} onPress={props.onLike} />}
          </View>
          <View {...VISUAL}>
            <Text className="text-soft-lg text-soft-text-primary">{text}</Text>
          </View>
          {failed ? (
            <TextButton onPress={props.onResend} className="self-start">
              <StatusIcon tone="error" size={16} />
              <Text className="text-soft-sm text-soft-error-text">没发出去，点这里重发</Text>
            </TextButton>
          ) : (
            <View pointerEvents="box-none" className="flex-row items-center gap-4">
              <View {...VISUAL}>
                <Text className="text-soft-sm text-soft-text-secondary">{props.time}</Text>
              </View>
              {props.onReply && (
                // 和点文字是同一件事，读屏不重复念
                <TextButton silent onPress={props.onReply}>
                  <Text className="text-soft-sm font-soft-medium text-soft-text-secondary">
                    回复
                  </Text>
                </TextButton>
              )}
            </View>
          )}
        </View>
        <Replies {...props} />
      </View>
    </View>
  );
}

/**
 * 垫在下面的整条：接住点按，也是读屏念的那个元素。
 * 和点赞、回复并列，不包住它们：读屏会把可点的一块念成一整句，里面的操作就点不到了
 */
function Whole({ label, onPress }: { label: string; onPress?: () => void }) {
  const { props, view, swept } = usePressable({ onPress, label, row: true });
  const rowActions = useRowActions();
  if (!onPress) return <View accessible {...view} {...rowActions} className="absolute inset-0" />;
  return (
    <Pressable {...props} {...rowActions} accessibilityHint="回复" className="absolute inset-0">
      {({ pressed }) => <PressLayer pressed={pressed && !swept} />}
    </Pressable>
  );
}

function Like({
  liked = false,
  likes = 0,
  onPress,
}: {
  liked?: boolean;
  likes?: number;
  onPress?: () => void;
}) {
  const color = useColor(liked ? "error-solid" : "text-secondary");
  const Icon = liked ? HeartFilledIcon : HeartIcon;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="赞"
      accessibilityState={{ selected: liked }}
      accessibilityValue={likes > 0 ? { text: `${likes} 个` } : undefined}
      disabled={!onPress}
      // 高 20，点按区域扩大到 48
      hitSlop={{ top: 14, bottom: 14, left: 16, right: 16 }}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "min-h-5 flex-row items-center gap-1 transition-opacity duration-100",
            pressed ? "opacity-60" : "opacity-100",
          )}
        >
          <Icon size={18} color={color} />
          {likes > 0 && (
            <Text
              className={cx(
                "text-soft-sm transition-colors duration-100",
                liked ? "text-soft-error-text" : "text-soft-text-secondary",
              )}
            >
              {likes}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

/** 一行字的按钮，按下时变淡 */
function TextButton({
  onPress,
  silent = false,
  gap = "gap-1",
  className,
  children,
}: {
  onPress?: () => void;
  /** 读屏跳过 */
  silent?: boolean;
  /** 图标和文字之间 */
  gap?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessible={!silent}
      importantForAccessibility={silent ? "no-hide-descendants" : "auto"}
      accessibilityRole="button"
      // 高 20，点按区域扩大到 48
      hitSlop={{ top: 14, bottom: 14, left: 12, right: 12 }}
      onPress={onPress}
      className={className}
    >
      {({ pressed }) => (
        <View
          accessibilityElementsHidden={silent}
          className={cx(
            "flex-row items-center transition-opacity duration-100",
            gap,
            pressed ? "opacity-60" : "opacity-100",
          )}
        >
          {children}
        </View>
      )}
    </Pressable>
  );
}

/** 回复区：先露出两条，其余点开再看 */
function Replies({
  replies = [],
  replyCount = replies.length,
  expanded = false,
  onExpand,
}: Pick<CommentItemProps, "replies" | "replyCount" | "expanded" | "onExpand">) {
  const chevronColor = useColor("brand-text");
  if (replies.length === 0) return null;
  const rest = replies.slice(SHOWN);
  return (
    <View className="rounded-soft-lg bg-soft-bg-sunken p-3">
      <View className="gap-2">
        {replies.slice(0, SHOWN).map((reply) => (
          <ReplyItem key={reply.id} {...reply} />
        ))}
      </View>
      <Collapse visible={expanded && rest.length > 0}>
        <View className="gap-2 pt-2">
          {rest.map((reply) => (
            <ReplyItem key={reply.id} {...reply} />
          ))}
        </View>
      </Collapse>
      <Collapse visible={!expanded && replyCount > SHOWN}>
        <TextButton onPress={onExpand} gap="gap-0.5" className="self-start pt-2">
          <Text className="text-soft-md font-soft-medium text-soft-brand-text">{`查看全部 ${replyCount} 条回复`}</Text>
          <ChevronRightIcon size={16} color={chevronColor} />
        </TextButton>
      </Collapse>
    </View>
  );
}

/** 评论下面的一条回复 ReplyItem */
export function ReplyItem({ name, text }: Omit<CommentReply, "id">) {
  return (
    <View accessible accessibilityLabel={`${name}回复，${text}`} className="flex-row gap-2">
      <Text
        numberOfLines={1}
        className="max-w-[40%] text-soft-md font-soft-medium text-soft-text-secondary"
      >
        {name}
      </Text>
      <Text className="flex-1 text-soft-md text-soft-text-primary">{text}</Text>
    </View>
  );
}
