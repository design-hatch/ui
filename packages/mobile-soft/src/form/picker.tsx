import { View } from "react-native";
import { type PickerSource, type PickerWheel, usePicker } from "@ui/base-native/picker";
import { Button } from "../basic/button";
import { BottomSheet } from "../feedback/bottom-sheet";
import { Wheel, type WheelProps } from "../parts/wheel";

export type { PickerNode, PickerOption, PickerTime } from "@ui/base-native/picker";

type SheetProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /** 点确定、点关闭、点遮罩、下拉和 Android 返回键都会调用 */
  onClose: () => void;
  /** 弹层的标题，写要选什么 */
  title: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

export type PickerProps = SheetProps & PickerSource;

/**
 * 选择器 Picker：从底部弹出滚轮，点“确定”才交出选好的值，用别的方式关掉都不变。
 * 和 SelectField 配合：点选择框时打开，日期和时间写成文字用基础库 date 里的 formatDay
 */
export function Picker({ visible, onClose, title, testID, ...source }: PickerProps) {
  return (
    <WheelSheet key={source.type} sheet={{ visible, onClose, title, testID }} source={source} />
  );
}

type WheelSheetProps = {
  /** 传给弹层的参数：显示、关闭、标题和测试标识 */
  sheet: SheetProps;
  /** 选什么：列表、时间、日期时间或者多级 */
  source: PickerSource;
};

/** 弹层里并排的几列滚轮，收拢到中间 */
function WheelSheet({ sheet, source }: WheelSheetProps) {
  const { visible, onClose } = sheet;
  const { columns, confirm } = usePicker({ visible, source, today: "今天" });
  return (
    <BottomSheet
      {...sheet}
      scrollable={false}
      actions={
        <Button
          label="确定"
          onPress={() => {
            confirm();
            onClose();
          }}
        />
      }
    >
      <View className="flex-row overflow-hidden">
        <View className="absolute inset-x-0 top-20 h-13 rounded-soft-full bg-soft-brand-muted" />
        {columns.map((column, index) => (
          <Wheel
            key={column.id}
            items={column.items}
            index={column.index}
            onChange={column.onChange}
            {...lookOf(column, source.type)}
            edge={
              columns.length === 1
                ? "both"
                : index === 0
                  ? "left"
                  : index === columns.length - 1
                    ? "right"
                    : undefined
            }
          />
        ))}
      </View>
    </BottomSheet>
  );
}

/** 每种列多宽、带什么单位 */
function lookOf(
  { kind }: PickerWheel,
  type: PickerSource["type"],
): Pick<WheelProps, "unit" | "width"> {
  // 和日期排在一起时窄一些
  const time = type === "datetime" ? 36 : 44;
  switch (kind) {
    case "option":
      return { width: 240 };
    case "day":
      return { width: 164 };
    case "hour":
      return { unit: "时", width: time };
    case "minute":
      return { unit: "分", width: time };
    case "level":
      return { width: 108 };
  }
}
