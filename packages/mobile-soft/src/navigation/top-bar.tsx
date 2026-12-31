import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../basic/button";
import { FadeLayer } from "../common/fade-layer";
import { IconButton } from "../basic/icon-button";
import { ArrowLeftIcon, CloseIcon } from "../common/icons";
import { cx, type IconComponent } from "../common/lib";
import { SearchField, type SearchFieldProps } from "../form/search-field";
import { Text } from "../common/text";
import { useSides } from "../common/use-sides";

export type TopBarAction = {
  icon: IconComponent;
  /** 无障碍名称，说清这个按钮做什么 */
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  /** 红点：有新消息时用。封面图上和画面上的不显示 */
  dot?: boolean;
};

type Left = {
  /** 点返回时调用。不传就没有返回按钮 */
  onBack?: () => void;
  /** 暂时不能返回，例如正在提交：返回变灰，点不动 */
  backDisabled?: boolean;
  /** 左边不放返回，换成别的，例如关闭、打开抽屉 */
  leading?: TopBarAction;
};
type Right = {
  /** 右边的图标按钮，最多两个 */
  actions?: readonly TopBarAction[];
};

export type TopBarProps = {
  /** 内容滚到顶部栏下面了：加上底色和下边缘的影子。大标题要等标题滚走才算 */
  scrolled?: boolean;
  /** 放在白色页面上：底色跟着换成白色，搜索框改用凹陷底色 */
  surface?: boolean;
  /** 和顶部栏一起固定的标签页、筛选条，影子在它们下面 */
  children?: ReactNode;
  /** 只用来排布。盖在封面图或画面上：absolute inset-x-0 top-0 */
  className?: string;
  testID?: string;
} & (
  | (Left & Right & { variant?: "page"; title?: string; heading?: undefined })
  /** 标题的位置放别的，例如头像、名字和状态，常用的排法是 TopBarHeading。占满中间，按钮照样靠右 */
  | (Left & Right & { variant?: "page"; heading: ReactNode; title?: undefined })
  | (Right & { variant: "root"; title: string })
  /** 大标题：没滚动时标题是滚动内容里的第一块 LargeTitle，滚走以后才显示在这里 */
  | (Left & Right & { variant: "large"; title: string })
  /** 有返回时，搜索框旁边不再显示“取消” */
  | (Left & { variant: "search"; search: SearchFieldProps })
  | {
      /** 多选 */
      variant: "select";
      /** 例如“已选 3 项” */
      title?: string;
      /** 点左边的关闭，退出多选 */
      onClose?: () => void;
      /** 右边的文字按钮，例如“全选” */
      action?: { label: string; onPress?: () => void; disabled?: boolean };
    }
  /** 封面图上：图滚走以后换成 page */
  | (Left & Right & { variant: "cover" })
  /** 画面上：相机和全屏看图。右边最多放一个，标题才居中 */
  | (Left & Right & { variant: "media"; title?: string })
);

/** 顶部栏 TopBar：自己让出顶部安全区。放在页面最前面，内容从它下面滚过 */
export function TopBar(props: TopBarProps) {
  const { scrolled = false, surface = false, children, className, testID } = props;
  const insets = useSafeAreaInsets();
  const sides = useSides();
  // 全屏的画面上，按钮留在屏幕两角
  const { paddingLeft, paddingRight } =
    props.variant === "media" ? { paddingLeft: insets.left, paddingRight: insets.right } : sides;
  const onPicture = props.variant === "cover" || props.variant === "media";

  return (
    <View
      testID={testID}
      // 按钮之间的空处留给下面的图
      pointerEvents={onPicture ? "box-none" : "auto"}
      style={{ paddingTop: insets.top, paddingLeft, paddingRight }}
      // 内容写在后面，不提高一层会盖住影子
      className={cx("z-10", className)}
    >
      <FadeLayer
        visible={scrolled && !onPicture}
        className={cx("shadow-soft-sm", surface ? "bg-soft-bg-surface" : "bg-soft-bg-page")}
      />
      <Row {...props} />
      {children}
    </View>
  );
}

/** 大标题 LargeTitle：放在滚动内容的最前面，和 variant 为 large 的顶部栏一起用。滚过 32 以后标题就看不见了，这时把 scrolled 设为 true */
export function LargeTitle({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="px-4 pb-5 text-soft-3xl font-soft-bold leading-8 text-soft-text-primary"
    >
      {children}
    </Text>
  );
}

export type TopBarHeadingProps = {
  title: string;
  /** 标题下面的一行，例如对方在不在线、共几个人 */
  description?: string;
  /** 标题左边的，例如头像。旁边写了名字，读屏念不念它由使用方决定 */
  leading?: ReactNode;
};

/** 顶部栏 heading 的常用排法 TopBarHeading：左边一个头像或图标，右边标题和一行说明 */
export function TopBarHeading({ title, description, leading }: TopBarHeadingProps) {
  return (
    <View className="flex-row items-center">
      {leading && <View className="pr-2">{leading}</View>}
      <View className="flex-1">
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          className="text-soft-lg font-soft-semibold text-soft-text-primary"
        >
          {title}
        </Text>
        {description !== undefined && (
          <Text numberOfLines={1} className="text-soft-xs text-soft-text-secondary">
            {description}
          </Text>
        )}
      </View>
    </View>
  );
}

function Row(props: TopBarProps) {
  switch (props.variant) {
    case "root":
      return (
        <View className="min-h-14 flex-row items-center pl-4 pr-1">
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            className="flex-1 text-soft-3xl font-soft-bold text-soft-text-primary"
          >
            {props.title}
          </Text>
          <Actions actions={props.actions} />
        </View>
      );
    case "search":
      return (
        <View
          className={cx(
            "min-h-14 flex-row items-center gap-1 pr-4",
            hasLeading(props) ? "pl-1" : "pl-4",
          )}
        >
          <Leading {...props} />
          <SearchField
            sunken={props.surface}
            cancelable={!hasLeading(props)}
            {...props.search}
            className="flex-1"
          />
        </View>
      );
    case "select":
      return (
        <View className="min-h-14 flex-row items-center gap-1 px-1">
          {props.onClose && (
            <IconButton icon={CloseIcon} label="退出多选" onPress={props.onClose} />
          )}
          <Title title={props.title} className={cx(!props.onClose && "pl-3")} />
          {props.action && <Button variant="ghost" {...props.action} />}
        </View>
      );
    case "cover":
      return (
        <View
          pointerEvents="box-none"
          className="min-h-14 flex-row items-center justify-between px-4"
        >
          {/* 没有返回时也占住左边，右边的按钮才靠右 */}
          <View pointerEvents="box-none">
            <Leading {...props} look="elevated" />
          </View>
          <Actions actions={props.actions} look="elevated" />
        </View>
      );
    case "media":
      return (
        <View pointerEvents="box-none" className="min-h-14 flex-row items-center px-4">
          {/* 左右两格一样宽，标题才居中 */}
          <View pointerEvents="box-none" className="min-w-12">
            <Leading {...props} look="media" />
          </View>
          <View pointerEvents="none" className="flex-1 items-center px-2">
            {props.title && (
              <View className="rounded-soft-full bg-soft-bg-media-overlay px-4 py-1">
                <Text
                  accessibilityRole="header"
                  numberOfLines={1}
                  className="text-soft-lg font-soft-semibold text-soft-text-on-media"
                >
                  {props.title}
                </Text>
              </View>
            )}
          </View>
          <View pointerEvents="box-none" className="min-w-12">
            <Actions actions={props.actions} look="media" />
          </View>
        </View>
      );
    default:
      if (props.variant !== "large" && props.heading !== undefined) {
        return (
          <View className="min-h-14 flex-row items-center px-1">
            <Leading {...props} />
            <View className={cx("flex-1", !hasLeading(props) && "pl-3")}>{props.heading}</View>
            <Actions actions={props.actions} />
          </View>
        );
      }
      return (
        <View className="min-h-14 flex-row items-center gap-1 px-1">
          <Leading {...props} />
          <Title
            title={props.title}
            className={cx(
              !hasLeading(props) && "pl-3",
              !props.actions?.length && "pr-3",
              // 大标题还看得见时，这里不重复显示；读屏也跳过看不见的字
              props.variant === "large" &&
                cx("transition-opacity duration-100", props.scrolled ? "opacity-100" : "opacity-0"),
            )}
          />
          <Actions actions={props.actions} />
        </View>
      );
  }
}

/** 二级页面的标题，占满中间，按钮才靠右 */
function Title({ title, className }: { title?: string; className?: string }) {
  if (!title) return <View className="flex-1" />;
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      className={cx("flex-1 text-soft-xl font-soft-semibold text-soft-text-primary", className)}
    >
      {title}
    </Text>
  );
}

const hasLeading = ({ onBack, leading }: Left) => Boolean(leading ?? onBack);

/** 封面图上和画面上的按钮要垫底，才看得清 */
type Look = "ghost" | "elevated" | "media";

function Leading({ onBack, backDisabled, leading, look }: Left & { look?: Look }) {
  const button =
    leading ??
    (onBack && { icon: ArrowLeftIcon, label: "返回", disabled: backDisabled, onPress: onBack });
  return button && <Action {...button} look={look} />;
}

function Actions({ actions, look = "ghost" }: Right & { look?: Look }) {
  if (!actions?.length) return null;
  return (
    <View className={cx("flex-row", look !== "ghost" && "gap-2")}>
      {actions.map((action) => (
        <Action key={action.label} {...action} look={look} />
      ))}
    </View>
  );
}

function Action({ dot, look = "ghost", ...button }: TopBarAction & { look?: Look }) {
  return look === "ghost" ? (
    <IconButton {...button} dot={dot} />
  ) : (
    <IconButton {...button} variant={look} />
  );
}
