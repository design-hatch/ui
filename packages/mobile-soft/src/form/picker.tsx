import { View } from "react-native";
import { type PickerSource, type PickerWheel, usePicker } from "@ui/base-native/picker";
import { BottomSheet } from "../feedback/bottom-sheet";
import { Wheel, type WheelProps } from "../parts/wheel";

export type { PickerNode, PickerOption, PickerTime } from "@ui/base-native/picker";

type SheetProps = {
  visible: boolean;
  /** 点确定、点关闭、点遮罩、下拉和 Android 返回键都会调用 */
  onClose: () => void;
  /** 例如“选择城市” */
  title: string;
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

/** 弹层里并排的几列滚轮，收拢到中间 */
function WheelSheet({ sheet, source }: { sheet: SheetProps; source: PickerSource }) {
  const { visible, onClose, title } = sheet;
  const { columns, confirm } = usePicker({ visible, source, today: "今天" });
  return (
    <BottomSheet
      {...sheet}
      scrollable={false}
      primary={{
        label: "确定",
        onPress: () => {
          confirm();
          onClose();
        },
      }}
    >
      <View className="flex-row overflow-hidden">
        <View className="absolute inset-x-0 top-20 h-13 rounded-soft-full bg-soft-brand-muted" />
        {columns.map((column, index) => (
          <Wheel
            key={column.id}
            items={column.items}
            index={column.index}
            onChange={column.onChange}
            {...lookOf(column, index, { title, type: source.type })}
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

/** 每种列叫什么、多宽、带什么单位 */
function lookOf(
  { kind, label }: PickerWheel,
  index: number,
  { title, type }: { title: string; type: PickerSource["type"] },
): Pick<WheelProps, "label" | "unit" | "width"> {
  // 和日期排在一起时窄一些
  const time = type === "datetime" ? 36 : 44;
  switch (kind) {
    case "option":
      return { label: title, width: 240 };
    case "day":
      return { label: "日期", width: 164 };
    case "hour":
      return { label: "小时", unit: "时", width: time };
    case "minute":
      return { label: "分钟", unit: "分", width: time };
    case "level":
      return { label: label ?? `第 ${index + 1} 级`, width: 108 };
  }
}
