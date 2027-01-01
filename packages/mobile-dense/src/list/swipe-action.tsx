import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { haptic } from "@ui/base-native/haptics";
import { closeOpenRow } from "@ui/base-native/open-row";
import { usePressable } from "@ui/base-native/pressable";
import { useSwipeRow } from "@ui/base-native/swipe-row";
import { TrashIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

/** 每个按钮的宽度 */
const BUTTON = 64;
/** “确认删除”的宽度 */
const CONFIRM = 128;

/**
 * 左滑露出的按钮是什么颜色
 *
 * - `neutral`：凹陷的灰底，普通操作用
 * - `brand`：品牌浅色，想突出的操作用
 * - `danger`：浅红，“删除”用
 * - `danger-solid`：实心红，“确认删除”用
 */
export type SwipeButtonTone = "neutral" | "brand" | "danger" | "danger-solid";

const TONES: Record<
  SwipeButtonTone,
  {
    /** 底色 */
    box: string;
    /** 按下时换成的底色，不写就叠一层 */
    pressed?: string;
    /** 文字颜色 */
    text: string;
    /** 图标颜色的变量名，和文字一致 */
    icon: string;
  }
> = {
  neutral: { box: "bg-dense-bg-sunken", text: "text-dense-text-primary", icon: "text-primary" },
  brand: { box: "bg-dense-brand-muted", text: "text-dense-brand-text", icon: "brand-text" },
  danger: { box: "bg-dense-error-muted", text: "text-dense-error-text", icon: "error-text" },
  "danger-solid": {
    box: "bg-dense-error-solid",
    pressed: "bg-dense-error-solid-pressed",
    text: "text-dense-error-on-solid",
    icon: "error-on-solid",
  },
};

export type SwipeButtonProps = {
  /** 两个字，例如“已读” */
  label: string;
  /** 文字上面的图标 */
  icon: IconComponent;
  /** 点按时调用，这时一行已经开始收回 */
  onPress: () => void;
  /** 按钮的颜色，默认 neutral */
  tone?: SwipeButtonTone;
};

/** 左滑露出的一个按钮 SwipeButton，铺满给它的地方 */
export function SwipeButton({ label, icon: Icon, onPress, tone = "neutral" }: SwipeButtonProps) {
  const look = TONES[tone];
  const color = useColor(look.icon);
  const { props } = usePressable({ onPress });
  return (
    <Pressable {...props} className="flex-1">
      {({ pressed }) => (
        <View
          className={cx(
            "flex-1 items-center justify-center gap-0.5 transition-colors duration-100",
            pressed && look.pressed ? look.pressed : look.box,
          )}
        >
          {!look.pressed && (
            <>
              <PressLayer pressed={pressed} />
              {/* 按钮之间的细线，画在按下的那一层上面，颜色不变 */}
              <View className="absolute inset-y-0 left-0 w-px bg-dense-border-default" />
            </>
          )}
          <Icon size={16} color={color} />
          <Text numberOfLines={1} className={cx("font-dense-medium text-dense-xs", look.text)}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export type SwipeActionProps = {
  /** 从左到右排，加上删除最多三个。点了先收回，再调用 onPress */
  actions?: readonly (Omit<SwipeButtonProps, "tone"> & {
    /** 按钮的颜色，默认 neutral。红色留给删除，不能选 */

    /**
     * 按钮的颜色，默认 neutral。红色留给删除，不能选
     *
     * - `neutral`：凹陷的灰底，普通操作用
     * - `brand`：品牌浅色，想突出的操作用
     */
    tone?: "neutral" | "brand";
  })[];
  /**
   * 传了才有“删除”，在最右边。点删除或者一直滑到底，都先换成“确认删除”，再点一次、这一行收起以后才调用。
   * 没删成时返回会出错的 Promise，这一行会恢复原样
   */
  onDelete?: () => void | Promise<unknown>;
  /**
   * 一开始就展开，用来告诉用户这里能左滑，之后由它自己记着。不传就是收着
   *
   * - `open`：停在全部操作按钮露出来
   * - `confirm`：停在“确认删除”
   */
  defaultStage?: "open" | "confirm";
  /** 例如正在批量选择 */
  disabled?: boolean;
  /** 一条 ListItem 或 ListRow */
  children: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 左滑操作 SwipeAction：包在一条列表项外面，放进 ListGroup。同一时间只展开一行。
 * 点别处要收回：页面最外层写 onTouchStart={closeSwipeAction}，滚动的容器写 onScrollBeginDrag={closeSwipeAction}
 */
export function SwipeAction({
  actions = [],
  onDelete,
  defaultStage,
  disabled = false,
  children,
  testID,
}: SwipeActionProps) {
  const canDelete = onDelete !== undefined;
  const swipe = useSwipeRow({
    motion,
    button: BUTTON,
    confirm: CONFIRM,
    actions,
    onDelete,
    defaultStage,
    disabled,
    onThreshold: () => haptic("threshold"),
  });

  return (
    <Animated.View style={swipe.frame} testID={testID}>
      <GestureDetector gesture={swipe.gesture}>
        <View {...swipe.row}>
          <Animated.View style={swipe.slide}>
            {children}
            {swipe.cover && <Pressable {...swipe.cover} />}
          </Animated.View>
          <Animated.View {...swipe.strip}>
            <View
              className="absolute inset-y-0 left-0 w-full flex-row"
              style={{ minWidth: swipe.total }}
            >
              {actions.map((action, index) => (
                <View
                  key={action.label}
                  // 没有删除时，多滑出来的一段由最后一个按钮铺满
                  className={cx("w-16", !canDelete && index === actions.length - 1 && "grow")}
                >
                  <SwipeButton {...action} onPress={() => swipe.press(index)} />
                </View>
              ))}
            </View>
            {canDelete && (
              <Animated.View style={swipe.danger}>
                <SwipeButton
                  tone={swipe.asking ? "danger-solid" : "danger"}
                  icon={TrashIcon}
                  label={swipe.asking ? "确认删除" : "删除"}
                  onPress={swipe.pressDelete}
                />
              </Animated.View>
            )}
          </Animated.View>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

/** 收回展开的那一行。按下就落在那一行里时不收，所以可以放心写在页面最外层的 onTouchStart 上 */
export function closeSwipeAction() {
  closeOpenRow();
}
