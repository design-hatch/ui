import { type ReactNode, useEffect, useState } from "react";
import { type ImageSourcePropType, Pressable, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaFrame } from "react-native-safe-area-context";
import { usePressable } from "@ui/base-native/pressable";
import { ContextMenu, type ContextMenuProps } from "@ui/mobile-soft/context-menu";
import { Image } from "@ui/mobile-soft/image";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { RowActions, useRowActions } from "@ui/base-native/row-actions";
import { Spinner } from "@ui/mobile-soft/spinner";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Text } from "@ui/mobile-soft/text";
import { formatSize } from "@ui/base-native/file-size";
import { UploadFileItem, type UploadFileItemProps } from "./upload-file-item";
import { useSides } from "@ui/mobile-soft/use-sides";

/** 发出去的文件，一定知道大小 */
export type MessageFile = Pick<UploadFileItemProps, "name" | "icon"> & { size: number };

type MessageContent =
  | { type?: "text"; text: string }
  | {
      type: "image";
      /** 传 null 表示还没拿到地址，显示加载中 */
      image: ImageSourcePropType | null;
      /** 图里是什么，给读屏念 */
      description?: string;
      /** 点图片，例如看大图 */
      onPress?: () => void;
    }
  | {
      type: "file";
      file: MessageFile;
      /** 点文件，例如打开它 */
      onPress?: () => void;
    };

type MessageBase = {
  /** 长按气泡弹出的操作，写法同 ContextMenu 的 groups。写在这里，亮起来的才只有气泡 */
  menu?: ContextMenuProps["groups"];
  /** 只用来排布。同一组的消息间隔 8，不同组间隔 16，由外面的列表决定 */
  className?: string;
  testID?: string;
};

/** 对方的消息，在左边 */
type OtherMessage = MessageBase & {
  side: "other";
  /** 是谁说的，只给读屏念，每一条都要传。画面上的名字写在 header */
  speaker: string;
  /**
   * 气泡左边，一般是 md 的 Avatar，宽 40。同一个人接着发的第二条起不传：位置留着，气泡才对得齐。
   * 中间隔了自己的消息、时间或系统提示，就算新的一组。整个对话都不放头像时传 null，不留位置
   */
  avatar?: ReactNode;
  /** 气泡上面，一般是名字，传文字就按名字的样子画；同一组的第二条起不传。读屏不念，念 speaker */
  header?: ReactNode;
} & (MessageContent | { type: "typing" });

/** 自己的消息，在右边 */
type SelfMessage = MessageBase & {
  side: "self";
  state?: "sent" | "sending" | "failed";
  /** 正在发的文件传了百分之几，0 到 100 */
  progress?: number;
  /** 取消正在发的文件。不传就没有取消按钮 */
  onCancel?: () => void;
  /** 没发出去时，点提示重发 */
  onResend?: () => void;
  /** 对方看过了，气泡下面显示“已读” */
  read?: boolean;
} & MessageContent;

export type MessageBubbleProps = OtherMessage | SelfMessage;

/** 消息气泡 MessageBubble：对方在左，自己在右。没发出去的留在原处，点提示重发，不自动删除 */
export function MessageBubble(props: MessageBubbleProps) {
  const { menu, className, testID } = props;
  const spinnerColor = useColor("text-secondary");

  const content = <Content {...props} />;
  const bubble =
    menu && props.type !== "typing" ? (
      <ContextMenu groups={menu} framed={false} align={props.side === "self" ? "right" : "left"}>
        {content}
      </ContextMenu>
    ) : (
      content
    );

  if (props.side === "other") {
    return (
      <View className={cx("flex-row gap-2", className)} testID={testID}>
        {props.avatar !== null && <View className="w-10">{props.avatar}</View>}
        <View className="shrink items-start gap-1">
          {props.header !== undefined && (
            // 是谁说的，和气泡一起念
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {typeof props.header === "string" ? (
                <Text numberOfLines={1} className="text-soft-xs text-soft-text-secondary">
                  {props.header}
                </Text>
              ) : (
                props.header
              )}
            </View>
          )}
          {bubble}
        </View>
      </View>
    );
  }

  const { state = "sent", read = false, onResend } = props;
  return (
    <View className={cx("items-end gap-1", className)} testID={testID}>
      <View className="flex-row items-center gap-2">
        {/* 文件自己有进度条 */}
        {state === "sending" && props.type !== "file" && <Spinner size={16} color={spinnerColor} />}
        {bubble}
      </View>
      {state === "failed" && <Resend onPress={onResend} />}
      {state === "sent" && read && (
        <Text
          accessible={false}
          importantForAccessibility="no"
          className="text-soft-xs text-soft-text-secondary"
        >
          已读
        </Text>
      )}
    </View>
  );
}

const STATES = { sent: "", sending: "正在发送", failed: "没发出去" } as const;

/** 气泡里的内容，读屏念成一句 */
function Content(props: MessageBubbleProps) {
  const self = props.side === "self";
  const state = (self && props.state) || "sent";
  // 最宽是屏幕的四分之三；两边让出来的不算
  const { width } = useSafeAreaFrame();
  const { paddingLeft, paddingRight } = useSides();
  const max = (width - paddingLeft - paddingRight) * 0.75;

  if (props.type === "typing") {
    return (
      <View
        accessible
        accessibilityLabel={`${props.speaker}正在输入`}
        accessibilityLiveRegion="polite"
        className="h-10 flex-row items-center gap-1 rounded-soft-2xl rounded-tl-soft-sm bg-soft-bg-surface px-4 shadow-soft-sm"
      >
        <TypingDots />
      </View>
    );
  }

  const status = self && state === "sent" && props.read ? "已读" : STATES[state];
  const spoken = (what: string) =>
    [self ? "我" : props.speaker, what, status].filter(Boolean).join("，");

  switch (props.type) {
    case "image":
      return (
        <ImageContent
          image={props.image}
          label={spoken(props.description ? `图片，${props.description}` : "图片")}
          onPress={props.onPress}
          width={Math.min(213, max)}
        />
      );
    case "file": {
      const sending = self && state === "sending";
      const cancel = sending ? props.onCancel : undefined;
      return (
        // 整个文件念成一句，里面的取消按钮读屏点不到，改成一个操作
        <RowActions
          actions={cancel ? [{ name: "cancel", label: "取消发送", onPress: cancel }] : []}
        >
          <Bubble
            label={spoken(`文件 ${props.file.name}，${formatSize(props.file.size)}`)}
            progress={sending ? (props.progress ?? 0) : undefined}
            onPress={props.onPress}
            rounded="rounded-soft-2xl"
          >
            <View
              importantForAccessibility="no-hide-descendants"
              style={{ width: Math.min(272, max) }}
            >
              <UploadFileItem
                {...props.file}
                state={sending ? "uploading" : "done"}
                progress={self ? props.progress : undefined}
                onRemove={cancel}
              />
            </View>
          </Bubble>
        </RowActions>
      );
    }
    default:
      return (
        <Bubble label={spoken(props.text)}>
          <View
            style={{ maxWidth: max }}
            className={cx(
              "min-h-10 rounded-soft-2xl px-4 py-2",
              self
                ? "rounded-br-soft-sm bg-soft-brand-muted"
                : "rounded-tl-soft-sm bg-soft-bg-surface shadow-soft-sm",
            )}
          >
            <Text className="text-soft-lg text-soft-text-primary">{props.text}</Text>
          </View>
        </Bubble>
      );
  }
}

function ImageContent({
  image,
  label,
  onPress,
  width,
}: {
  image: ImageSourcePropType | null;
  label: string;
  onPress?: () => void;
  width: number;
}) {
  const [failed, setFailed] = useState(false);
  /** 每重试一次加一，让图片重新加载 */
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt(attempt + 1);
  return (
    // 整张图念成一句，里面的“点按重试”读屏点不到，改成一个操作
    <RowActions actions={failed ? [{ name: "retry", label: "重新加载", onPress: retry }] : []}>
      <Bubble
        label={failed ? `${label}，加载失败` : label}
        onPress={onPress}
        rounded="rounded-soft-xl"
      >
        <View style={{ width }}>
          <Image
            key={attempt}
            source={image}
            onStateChange={(state) => setFailed(state === "error")}
          />
        </View>
      </Bubble>
    </RowActions>
  );
}

/** 读屏念的那个元素，长按菜单的操作也接在这里。传了 onPress 才能点 */
function Bubble({
  label,
  progress,
  onPress,
  rounded,
  children,
}: {
  label: string;
  progress?: number;
  onPress?: () => void;
  /** 按下时那一层的圆角 */
  rounded?: string;
  children: ReactNode;
}) {
  const { props, view, swept } = usePressable({ onPress, label, row: true });
  const spoken = {
    accessible: true,
    accessibilityValue:
      progress === undefined ? undefined : { min: 0, max: 100, now: Math.round(progress) },
    ...useRowActions(),
  };
  if (!onPress) {
    return (
      <View {...view} {...spoken}>
        {children}
      </View>
    );
  }
  return (
    <Pressable {...props} {...spoken}>
      {({ pressed }) => (
        <>
          {children}
          {/* 图片和文件铺满了气泡，按下的一层要盖在它们上面 */}
          <PressLayer pressed={pressed && !swept} className={rounded} />
        </>
      )}
    </Pressable>
  );
}

function Resend({ onPress }: { onPress?: () => void }) {
  const { props } = usePressable({ onPress });
  return (
    <Pressable
      {...props}
      // 高 20，点按区域扩大到 48。离气泡只有 4，其余的往下扩，免得抢走气泡下沿的点击
      hitSlop={{ top: 4, bottom: 24, left: 16, right: 16 }}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "flex-row items-center gap-1 transition-opacity duration-100",
            pressed ? "opacity-60" : "opacity-100",
          )}
        >
          <StatusIcon tone="error" size={16} />
          <Text className="text-soft-sm text-soft-error-text">没发出去，点这里重发</Text>
        </View>
      )}
    </Pressable>
  );
}

/** 三个点轮流亮一遍，和骨架屏明暗一次一样长 */
const CYCLE = 1500;

/** 正在输入的三个点，从左到右轮流变深。打开“减弱动态效果”时停住，就是设计稿画的样子 */
function TypingDots() {
  /** 从 0 到 3，走到几就是第几个点最深 */
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.set(0);
    turn.set(withRepeat(withTiming(3, { duration: CYCLE, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [turn]);
  return [0, 1, 2].map((index) => <Dot key={index} index={index} turn={turn} />);
}

function Dot({ index, turn }: { index: number; turn: SharedValue<number> }) {
  const fade = useAnimatedStyle(() => ({
    opacity: interpolate((index - turn.get() + 3) % 3, [0, 1, 2, 3], [1, 0.6, 0.3, 1]),
  }));
  return (
    <Animated.View style={fade}>
      <View className="h-2 w-2 rounded-soft-full bg-soft-text-tertiary" />
    </Animated.View>
  );
}
