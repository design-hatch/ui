import { usePageBars } from "@ui/base-native/page-bars";
import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton, type IconButtonProps } from "../basic/icon-button";
import { Environment, type Surface, useSurface } from "../common/environment";
import { FadeLayer } from "../common/fade-layer";
import { ArrowLeftIcon } from "../common/icons";
import { cx } from "../common/lib";
import { Text } from "../common/text";
import { useSides } from "../common/use-sides";
import { withClasses } from "../parts/classes";

export type TopBarClassNames = {
  /** 放左、中、右三块的那一行：最小高、留白、间隔 */
  box?: string;
  /** 中间那一块 */
  title?: string;
};

export type TopBarProps = {
  classNames?: TopBarClassNames;
  /** 左边，一般是 TopBarBack，也可以是关闭、打开抽屉这类 IconButton */
  leading?: ReactNode;
  /**
   * 中间，占满左右两块之间。传文字用标题的字样，读屏当作标题念；
   * 传节点原样放，例如搜索框、头像加名字
   */
  title?: ReactNode;
  /** 右边，放 IconButton 或文字按钮，几个写在 <>…</> 里 */
  trailing?: ReactNode;
  /** 下面一起固定的，例如标签页、筛选条、步骤条，影子在它们下面 */
  footer?: ReactNode;
  /** 文字标题的字样：md 是二级页面的，lg 是一级页面的大字 */
  size?: "md" | "lg";
  /** 标题靠左还是居中。居中时左右两块占一样宽，标题才在正中 */
  align?: "start" | "center";
  /**
   * 标题滚过以后才显示：没滚过时不显示、位置留着，滚过了淡入。页面最前面放了 LargeTitle 时用，
   * 大标题还看得见时栏里不重复写一遍。读屏跳过看不见的字
   */
  titleOnScroll?: boolean;
  /** 内容滚到顶部栏下面了：加上底色和下边缘的影子。放在 Page 里不用传，页面会告诉它 */
  scrolled?: boolean;
  /**
   * 放在什么上面，不传就看外面的环境，最外面是页面色。
   * surface 是白色页面，滚动后的底色跟着换成白色；
   * image 是盖在封面图、地图上，media 是盖在相机、全屏看图上：这两种没有底色，
   * 两边离屏幕 16，空处的点按留给下面，里面的图标按钮自己垫上底
   */
  surface?: Surface;
  /** 只用来排布。盖在图片上：absolute inset-x-0 top-0 */
  className?: string;
  testID?: string;
};

/**
 * 顶部栏 TopBar：左、中、右和下面四块自己放内容，自己让出顶部安全区。放在页面最前面，内容从它下面滚过。
 * 它把自己的底色告诉里面的内容：搜索框在白色上换成凹陷底色，图标按钮在图片上垫上底
 */
export function TopBar({
  leading,
  title,
  trailing,
  footer,
  size = "md",
  align = "start",
  titleOnScroll = false,
  scrolled: wantsScrolled,
  surface: wantsSurface,
  className,
  classNames,
  testID,
}: TopBarProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const outer = useSurface();
  const page = usePageBars();
  const surface = wantsSurface ?? outer;
  const scrolled = wantsScrolled ?? page.scrolled ?? false;
  const floating = surface === "image" || surface === "media";
  // 全屏的画面上，按钮留在屏幕两角
  const { paddingLeft, paddingRight } =
    surface === "media" ? { paddingLeft: insets.left, paddingRight: insets.right } : sides;
  const centered = align === "center";

  return (
    <View
      testID={testID}
      // 按钮之间的空处留给下面的图
      pointerEvents={floating ? "box-none" : "auto"}
      style={{ paddingTop: insets.top, paddingLeft, paddingRight }}
      // 内容写在后面，不提高一层会盖住影子
      className={cx("z-10", className)}
    >
      <FadeLayer
        visible={scrolled && !floating}
        className={cx(
          "shadow-soft-sm",
          surface === "surface" ? "bg-soft-bg-surface" : "bg-soft-bg-page",
        )}
      />
      <Environment surface={surface}>
        <View
          pointerEvents={floating ? "box-none" : "auto"}
          className={withClasses(
            cx(
              "min-h-14 flex-row items-center",
              // 图标按钮自己带着 12 的边，旁边没有它们时这一行自己让出 16。
              // 留白写在这一行上，不写在标题上：Android 上文字自己的留白带小数时会差一个像素
              floating
                ? "px-4"
                : cx(
                    "gap-1",
                    centered || leading !== undefined ? "pl-1" : "pl-4",
                    centered || trailing !== undefined ? "pr-1" : "pr-4",
                  ),
            ),
            classNames?.box,
          )}
        >
          {/* 居中时左右两格一样宽；图片上没有左边时也占住位置，右边的才靠右 */}
          {(leading !== undefined || centered) && (
            <View pointerEvents="box-none" className={cx("flex-row", centered && "min-w-12")}>
              {leading}
            </View>
          )}
          <Middle
            title={title}
            size={size}
            centered={centered}
            floating={floating}
            hidden={titleOnScroll ? !scrolled : undefined}
            className={classNames?.title}
          />
          {(trailing !== undefined || centered) && (
            <View
              pointerEvents="box-none"
              className={cx("flex-row justify-end", floating && "gap-2", centered && "min-w-12")}
            >
              {trailing}
            </View>
          )}
        </View>
        {footer}
      </Environment>
    </View>
  );
}

function Middle({
  title,
  size,
  centered,
  floating,
  hidden,
  className,
}: {
  title: ReactNode;
  size: "md" | "lg";
  centered: boolean;
  floating: boolean;
  hidden: boolean | undefined;
  className: string | undefined;
}) {
  const surface = useSurface();
  // 传了 titleOnScroll 才写过渡：不透明度的类带变量，中途加上会让标题重新挂载
  const fade =
    hidden !== undefined &&
    cx("transition-opacity duration-100", hidden ? "opacity-0" : "opacity-100");

  if (typeof title !== "string") {
    return (
      <View
        // 没放东西时也占满中间，右边的才靠右；空处的点按留给下面的图
        pointerEvents={title === undefined || title === null ? "none" : "box-none"}
        accessibilityElementsHidden={hidden}
        importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
        className={cx("flex-1", centered && "items-center px-2", fade, className)}
      >
        {title}
      </View>
    );
  }

  if (surface === "media") {
    // 画面上的字垫一块深色才看得清
    return (
      <View
        pointerEvents="none"
        className={cx("flex-1 px-2", centered ? "items-center" : "items-start", fade, className)}
      >
        <View className="rounded-soft-full bg-soft-bg-media-overlay px-4 py-1">
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            className="text-soft-lg font-soft-semibold text-soft-text-on-media"
          >
            {title}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <Text
      accessibilityRole="header"
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no" : "auto"}
      numberOfLines={1}
      className={cx(
        "flex-1 text-soft-text-primary",
        size === "lg" ? "text-soft-3xl font-soft-bold" : "text-soft-xl font-soft-semibold",
        centered && "text-center",
        floating && "px-2",
        fade,
        className,
      )}
    >
      {title}
    </Text>
  );
}

export type TopBarBackProps = Omit<IconButtonProps, "icon" | "label" | "dot"> & {
  /** 读屏念的名字，默认“返回” */
  label?: string;
};

/**
 * 返回按钮 TopBarBack：放在顶部栏的 leading 里。暂时不能返回时传 disabled，例如正在提交。
 * 和别的图标按钮一样，盖在图片上时自己垫上底
 */
export function TopBarBack({ label = "返回", ...button }: TopBarBackProps) {
  return <IconButton {...(button as IconButtonProps)} icon={ArrowLeftIcon} label={label} />;
}

/**
 * 大标题 LargeTitle：放在滚动内容的最前面，顶部栏用同样的 title，再传 titleOnScroll。
 * 滚过 32 以后大标题就看不见了，这时才算 scrolled：放在 Page 里给它传 scrolledAfter={32}
 */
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
