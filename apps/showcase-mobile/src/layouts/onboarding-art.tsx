import { VariableContextProvider } from "nativewind";
import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { useColor } from "@ui/mobile-soft/lib";
import { ListItem, type ListItemProps } from "@ui/mobile-soft/list";
import { MessageBubble } from "@ui/mobile-soft/message-bubble";
import {
  BellRingIcon,
  CalendarIcon,
  FolderIcon,
  ListChecksIcon,
  PhoneIcon,
  UmbrellaIcon,
} from "../sample-icons";

// 引导页的插图，用真实的组件拼，换品牌色时会一起变

/** 设计稿上插图的大小，里面的东西按它摆 */
const STAGE = { width: 343, height: 400 };

/** 插图的底。地方不够时里面整个缩小，够大时居中 */
function Stage({ children }: { children: ReactNode }) {
  const [area, setArea] = useState(STAGE);
  const scale = Math.min(1, area.width / STAGE.width, area.height / STAGE.height);
  return (
    <View
      // 插图只是装饰，好处写在下面的文字里
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      onLayout={({ nativeEvent: { layout } }) => setArea(layout)}
      className="flex-1 items-center justify-center overflow-hidden rounded-soft-3xl bg-soft-brand-muted"
    >
      {/* 不许它跟着压扁，不然缩小会算两遍 */}
      <View className="shrink-0" style={{ ...STAGE, transform: [{ scale }] }}>
        {children}
      </View>
    </View>
  );
}

/** 单独浮着的一条，列表项自己没有底色 */
function Card({
  left,
  top,
  width,
  ...item
}: ListItemProps & Record<"left" | "top" | "width", number>) {
  return (
    <View
      className="absolute rounded-soft-2xl bg-soft-bg-surface shadow-soft-sm"
      style={{ left, top, width }}
    >
      <ListItem {...item} />
    </View>
  );
}

export function GatherArt() {
  return (
    <Stage>
      <View className="absolute left-[41px] top-[69px] h-[262px] w-[262px] rounded-soft-full bg-soft-bg-surface opacity-50" />
      <Card
        left={20}
        top={72}
        width={268}
        icon={CalendarIcon}
        title="牙医复查"
        description="明天 14:00"
      />
      <Card
        left={55}
        top={164}
        width={268}
        icon={FolderIcon}
        title="租房合同"
        description="3 个文件"
      />
      <Card
        left={20}
        top={256}
        width={268}
        icon={ListChecksIcon}
        title="周末采购"
        description="还剩 4 项"
      />
    </Stage>
  );
}

export function RemindArt() {
  const bell = useColor("brand-text");
  return (
    <Stage>
      <View className="absolute left-[91px] top-9 h-40 w-40 items-center justify-center rounded-soft-full bg-soft-bg-surface">
        <BellRingIcon size={72} color={bell} />
      </View>
      <Card
        left={20}
        top={224}
        width={303}
        icon={UmbrellaIcon}
        title="带上雨伞"
        description="出门前 10 分钟提醒"
        value="08:30"
      />
      <Card
        left={20}
        top={308}
        width={303}
        icon={PhoneIcon}
        title="给妈妈打电话"
        description="每周日提醒"
        value="19:00"
      />
    </Stage>
  );
}

export function TogetherArt() {
  return (
    <Stage>
      <View className="absolute inset-x-0 top-10 flex-row items-end justify-center gap-4">
        <OnTint>
          <Avatar name="妈妈" size="lg" />
        </OnTint>
        <OnTint solid>
          <Avatar name="我" size="xl" />
        </OnTint>
        <OnTint>
          <Avatar name="小林" size="lg" />
        </OnTint>
      </View>
      <View className="absolute inset-x-5 top-[152px] gap-4">
        <OnTint>
          <MessageBubble
            side="other"
            speaker="妈妈"
            avatar={<Avatar name="妈妈" />}
            header="妈妈"
            text="今晚回家吃饭吗？"
          />
        </OnTint>
        <OnTint solid>
          <MessageBubble side="self" text="回，我带水果回来。" />
        </OnTint>
        <OnTint>
          <MessageBubble
            side="other"
            speaker="小林"
            avatar={<Avatar name="小林" />}
            header="小林"
            text="太好了，等你！"
          />
        </OnTint>
      </View>
    </Stage>
  );
}

/** 插图的底就是组件用的品牌浅底，放上去会看不见。只在这一块里换成白底，自己的换成实心 */
function OnTint({ solid = false, children }: { solid?: boolean; children: ReactNode }) {
  const surface = useColor("bg-surface");
  const brand = useColor("brand-solid");
  const onBrand = useColor("brand-on-solid");
  return (
    <VariableContextProvider
      value={
        solid
          ? {
              "--color-soft-brand-muted": brand,
              "--color-soft-brand-text": onBrand,
              "--color-soft-text-primary": onBrand,
            }
          : { "--color-soft-brand-muted": surface }
      }
    >
      {children}
    </VariableContextProvider>
  );
}
