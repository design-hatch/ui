import { View } from "react-native";
import { CheckIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { StatusIcon } from "../feedback/status-icon";
import { Text } from "../common/text";

export type StepItem = {
  /** 这一步叫什么，例如“填写信息”。各步不能重复 */
  title: string;
  /** 补充说明，只有纵向显示 */
  description?: string;
};

export type StepsProps = {
  /** 3 到 5 步。只有 2 步时用 compact */
  items: readonly StepItem[];
  /** 现在是第几步，从 0 开始。等于步数时表示全部完成 */
  current: number;
  /** 只用来排布 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
} & (
  | {
      /**
       * 步骤怎么排，默认 horizontal
       *
       * - `horizontal`：横着排成一行，不显示补充说明
       * - `vertical`：从上往下排，要说明每一步时用
       */
      variant?: "horizontal" | "vertical";
      /** 当前这一步出错了 */
      error?: boolean;
    }
  | {
      /** 紧凑：一行字加一条分段的进度，空间小或者只有 2 步时用 */
      variant: "compact";
      /** 紧凑的样子不显示出错，不能传 */
      error?: undefined;
    }
);

/**
 * 一步现在是什么状态，按 current 和 error 算出来
 *
 * - `done`：已经完成，圆圈里是勾
 * - `current`：正在这一步
 * - `upcoming`：还没到
 * - `error`：正在这一步，但是出错了
 */
type StepState = "done" | "current" | "upcoming" | "error";

/** 步骤条 Steps：说明一共几步、现在到哪一步，只看不能点 */
export function Steps({
  items,
  current,
  variant = "horizontal",
  error = false,
  className,
  testID,
}: StepsProps) {
  if (variant === "compact") {
    const index = Math.min(current, items.length - 1);
    return (
      <View testID={testID} className={cx("gap-2", className)}>
        <View className="flex-row items-center justify-between gap-3">
          <Text className="shrink text-soft-lg font-soft-semibold text-soft-text-primary">
            {items[index]?.title}
          </Text>
          <Text className="text-soft-sm text-soft-text-secondary">
            {`第 ${index + 1} 步，共 ${items.length} 步`}
          </Text>
        </View>
        <View className="flex-row gap-1">
          {items.map((item, step) => (
            <Line
              key={item.title}
              filled={step <= current}
              className="h-1 flex-1 rounded-soft-full"
            />
          ))}
        </View>
      </View>
    );
  }

  const Step = variant === "vertical" ? VerticalStep : HorizontalStep;
  return (
    <View testID={testID} className={cx(variant === "vertical" ? "gap-1" : "flex-row", className)}>
      {items.map((item, index) => (
        <Step
          key={item.title}
          {...item}
          index={index}
          last={index === items.length - 1}
          state={
            index < current ? "done" : index > current ? "upcoming" : error ? "error" : "current"
          }
        />
      ))}
    </View>
  );
}

type StepProps = StepItem & {
  /** 第几步，从 0 开始 */
  index: number;
  /** 是不是最后一步，最后一步后面没有连线 */
  last: boolean;
  /** 这一步的状态，决定圆圈和文字的样子 */
  state: StepState;
};

const TITLES: Record<StepState, string> = {
  done: "text-soft-text-primary",
  current: "font-soft-semibold text-soft-text-primary",
  upcoming: "text-soft-text-secondary",
  error: "text-soft-error-text",
};

// 描边和底色一直都有，没有描边的写成和底色相同：从没有变成有，iOS 会从黑色开始过渡。出错时被图标盖满
const CIRCLES: Record<StepState, string> = {
  done: "border-soft-brand-muted bg-soft-brand-muted",
  current: "border-soft-brand-solid bg-soft-brand-solid",
  upcoming: "border-soft-border-strong bg-soft-bg-surface",
  error: "border-soft-error-solid bg-soft-error-solid",
};

function HorizontalStep(step: StepProps) {
  const { title, index, last, state } = step;
  return (
    <View className="flex-1 items-center gap-1.5">
      <View className="flex-row items-center gap-1 self-stretch">
        {/* 第一步前面、最后一步后面的线不显示，只占位置 */}
        <Line
          filled={state !== "upcoming"}
          className={cx("h-0.5 flex-1", index === 0 && "opacity-0")}
        />
        <Circle index={index} state={state} />
        <Line filled={state === "done"} className={cx("h-0.5 flex-1", last && "opacity-0")} />
      </View>
      <Text className={cx("px-1 text-center text-soft-sm", TITLES[state])}>{title}</Text>
    </View>
  );
}

function VerticalStep(step: StepProps) {
  const { title, description, index, last, state } = step;
  return (
    <View className="min-h-18 flex-row gap-3">
      <View className="items-center gap-1">
        <Circle index={index} state={state} />
        <Line filled={state === "done"} className={cx("w-0.5 flex-1", last && "opacity-0")} />
      </View>
      <View className="flex-1 py-0.5">
        <Text className={cx("text-soft-lg", TITLES[state])}>{title}</Text>
        {description !== undefined && (
          <Text className="text-soft-sm text-soft-text-secondary">{description}</Text>
        )}
      </View>
    </View>
  );
}

type LineProps = {
  /** 这一段走过了没有，走过的换成品牌色 */
  filled: boolean;
  /** 线的大小和位置 */
  className: string;
};

function Line({ filled, className }: LineProps) {
  return (
    <View
      className={cx(
        "transition-colors duration-100",
        filled ? "bg-soft-border-selected" : "bg-soft-border-default",
        className,
      )}
    />
  );
}

type CircleProps = {
  /** 第几步，从 0 开始，圆圈里的数字比它大 1 */
  index: number;
  /** 这一步的状态，决定圆圈的样子 */
  state: StepState;
};

function Circle({ index, state }: CircleProps) {
  const checkColor = useColor("brand-text");
  return (
    <View
      className={cx(
        "h-7 w-7 items-center justify-center rounded-soft-full border transition-colors duration-100",
        CIRCLES[state],
      )}
    >
      {state === "done" ? (
        <CheckIcon size={16} color={checkColor} />
      ) : state === "error" ? (
        <StatusIcon tone="error" size={28} />
      ) : (
        <Text
          className={cx(
            "text-soft-sm font-soft-semibold",
            state === "current" ? "text-soft-brand-on-solid" : "text-soft-text-secondary",
          )}
        >
          {index + 1}
        </Text>
      )}
    </View>
  );
}
