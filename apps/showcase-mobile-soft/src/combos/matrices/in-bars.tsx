import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Badge } from "@ui/mobile-soft/badge";
import { BottomBar, BottomBarItem, type BottomBarVariant } from "@ui/mobile-soft/bottom-bar";
import { Button } from "@ui/mobile-soft/button";
import { Checkbox } from "@ui/mobile-soft/checkbox";
import { Chip } from "@ui/mobile-soft/chip";
import type { Surface } from "@ui/mobile-soft/environment";
import { FloatingBar } from "@ui/mobile-soft/floating-bar";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { EllipsisIcon, InboxIcon, SearchIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { ImageFill } from "@ui/mobile-soft/image-fill";
import { cx } from "@ui/mobile-soft/lib";
import { SearchField } from "@ui/mobile-soft/search-field";
import { SegmentedControl } from "@ui/mobile-soft/segmented-control";
import { Stepper } from "@ui/mobile-soft/stepper";
import { Tabs } from "@ui/mobile-soft/tabs";
import { Text } from "@ui/mobile-soft/text";
import { TextButton } from "@ui/mobile-soft/text-button";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { BarHeading } from "../../components/bar-heading";
import { InPage } from "../../pane";
import { SAMPLE_IMAGE } from "../../sample-image";
import { Section } from "../../section";
import { Axis, Case } from "../matrix";

const nothing = () => {};
const back = <TopBarBack onPress={nothing} />;
const more = <IconButton icon={EllipsisIcon} onPress={nothing} />;

const SURFACES = [
  // 四项在 320 宽的屏上各只放得下两个字
  { value: "page", label: "页面" },
  { value: "surface", label: "白色" },
  { value: "image", label: "图片" },
  { value: "media", label: "画面" },
] as const satisfies readonly { value: Surface; label: string }[];

const BACKDROPS: Partial<Record<Surface, string>> = {
  surface: "bg-soft-bg-surface",
  media: "bg-soft-bg-media",
};

/** 栏排在页面中间，左右铺满屏幕，后面垫上这种底色 */
function Strip({
  label,
  surface = "page",
  children,
}: {
  label: string;
  surface?: Surface;
  children: ReactNode;
}) {
  return (
    <Case label={label}>
      <InPage>
        <View className={cx("-mx-4", BACKDROPS[surface])}>
          {surface === "image" && (
            <View className="absolute inset-0">
              <ImageFill source={SAMPLE_IMAGE} />
            </View>
          )}
          {children}
        </View>
      </InPage>
    </Case>
  );
}

const VARIANTS = [
  { value: "flat", label: "平的" },
  { value: "raised", label: "抬起" },
  { value: "floating", label: "悬浮" },
] as const satisfies readonly { value: BottomBarVariant; label: string }[];

const SEGMENTS = [
  { value: "a", label: "第一段" },
  { value: "b", label: "第二段" },
  { value: "c", label: "第三段" },
] as const;

/**
 * 顶部栏的左、中、右、下四个位置一样样换，再换放在什么上面：白色页面上搜索框换成凹陷底色，
 * 图片和画面上没有底色、图标按钮自己垫上底。底部栏换三种样子，里面放的东西照旧
 */
export function InBarsMatrix() {
  const [surface, setSurface] = useState<Surface>("page");
  const [scrolled, setScrolled] = useState<"no" | "yes">("no");
  const [variant, setVariant] = useState<BottomBarVariant>("flat");
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<"a" | "b" | "c">("a");
  const [tab, setTab] = useState("a");
  const [checked, setChecked] = useState(false);
  const [count, setCount] = useState(1);
  const [chip, setChip] = useState(true);
  const bar = { surface, scrolled: scrolled === "yes" };
  // 图片和画面上没有底色，没有自己垫底的东西压在上面看不清，不算能放进去的
  const picture = surface === "image" || surface === "media";
  const search = { placeholder: "搜索", value: query, onChangeText: setQuery };
  const top = (label: string, node: ReactNode) => (
    <Strip label={label} surface={surface}>
      {node}
    </Strip>
  );
  const bottom = (label: string, node: ReactNode, box?: string) => (
    <Strip label={label}>
      <BottomBar
        avoidKeyboard={false}
        variant={variant}
        covering
        classNames={box ? { box } : undefined}
      >
        {variant === "floating" ? <FloatingBar className={box}>{node}</FloatingBar> : node}
      </BottomBar>
    </Strip>
  );
  return (
    <>
      <Section title="顶部栏 × 放的东西">
        <Axis label="底色" items={SURFACES} value={surface} onValueChange={setSurface} />
        <Axis
          label="滚动"
          items={[
            { value: "no", label: "没滚" },
            { value: "yes", label: "滚过了" },
          ]}
          value={scrolled}
          onValueChange={setScrolled}
        />
        {picture && (
          <Text className="text-soft-xs text-soft-text-secondary">
            图片和画面上没有底色：图标按钮自己垫上底，画面上的文字标题垫深色。应用拼的标题、标签页这类没有底的不列。图片上的文字标题和文字操作直接压在图上，看不看得清要看图，深色下字是浅的，更要留意
          </Text>
        )}
        {top("只有标题", <TopBar {...bar} title="标题" />)}
        {top(
          "返回、标题、一个图标",
          <TopBar {...bar} title="标题" leading={back} trailing={more} />,
        )}
        {top(
          "返回、很长的标题、两个图标，一个带角标",
          <TopBar
            {...bar}
            title="标题很长很长很长很长很长很长很长很长"
            leading={back}
            trailing={
              <>
                <IconButton icon={SearchIcon} onPress={nothing} />
                <IconButton icon={InboxIcon} badge={<Badge count={3} />} onPress={nothing} />
              </>
            }
          />,
        )}
        {top(
          "标题居中，右边放文字操作",
          <TopBar
            {...bar}
            align="center"
            title="标题"
            leading={back}
            trailing={
              <TextButton
                size="lg"
                label="完成"
                className="min-h-soft-control-lg justify-center px-3"
                onPress={nothing}
              />
            }
          />,
        )}
        {top(
          "右边放按钮",
          <TopBar
            {...bar}
            title="标题"
            leading={back}
            trailing={<Button size="sm" label="按钮" className="mr-3" onPress={nothing} />}
          />,
        )}
        {top(
          "左边放头像，大字标题",
          <TopBar
            {...bar}
            size="lg"
            title="标题"
            leading={<Avatar name="头像" className="ml-4" />}
            trailing={more}
          />,
        )}
        {!picture &&
          top(
            "中间放应用拼的两行字",
            <TopBar
              {...bar}
              classNames={{ box: "gap-0" }}
              title={
                <BarHeading leading={<Avatar name="头像" />} title="标题" description="说明" />
              }
              leading={back}
              trailing={more}
            />,
          )}
        {top(
          "中间放搜索框",
          <TopBar {...bar} leading={back} title={<SearchField cancelable={false} {...search} />} />,
        )}
        {top(
          "只放搜索框，带取消",
          <TopBar {...bar} title={<SearchField {...search} className="mx-4" />} />,
        )}
        {top(
          "下面放分段控件",
          <TopBar
            {...bar}
            title="标题"
            leading={back}
            footer={
              <SegmentedControl
                items={SEGMENTS}
                value={segment}
                onValueChange={setSegment}
                className="mx-4 mb-3 mt-1"
              />
            }
          />,
        )}
        {!picture &&
          top(
            "下面放标签页",
            <TopBar
              {...bar}
              size="lg"
              title="标题"
              trailing={more}
              footer={<Tabs items={SEGMENTS} value={tab} onValueChange={setTab} />}
            />,
          )}
        {top(
          "下面放筛选标签",
          <TopBar
            {...bar}
            title="标题"
            leading={back}
            footer={
              <View className="flex-row gap-2 px-4 pb-3 pt-1">
                <Chip label="选中的" selected={chip} onPress={() => setChip(!chip)} />
                <Chip label="能展开" expanded={false} onPress={nothing} />
              </View>
            }
          />,
        )}
      </Section>
      <Section title="底部栏 × 放的东西">
        <Axis label="样子" items={VARIANTS} value={variant} onValueChange={setVariant} />
        {bottom(
          "一个按钮",
          <Button size="xl" label="主要操作" className="flex-1" onPress={nothing} />,
        )}
        {bottom(
          "两个按钮并排",
          <>
            <Button variant="secondary" label="次要" className="flex-1" onPress={nothing} />
            <Button label="主要操作" className="flex-1" onPress={nothing} />
          </>,
          "flex-row items-center gap-3",
        )}
        {bottom(
          "两行字和按钮",
          <>
            <View className="flex-1">
              <Text className="text-soft-xs text-soft-text-secondary">小字</Text>
              <Text
                numberOfLines={1}
                className="text-soft-xl font-soft-semibold text-soft-text-primary"
              >
                大字很长很长很长很长
              </Text>
            </View>
            <Button label="主要操作" onPress={nothing} />
          </>,
          "flex-row items-center gap-3",
        )}
        {bottom(
          "复选和按钮",
          <>
            <Checkbox label="全选" value={checked} onValueChange={setChecked} className="flex-1" />
            <Button label="主要操作" onPress={nothing} />
          </>,
          "flex-row items-center gap-3",
        )}
        {bottom(
          "步进器和按钮",
          <>
            <Stepper value={count} onChange={setCount} />
            <Button label="主要操作" className="flex-1" onPress={nothing} />
          </>,
          "flex-row items-center gap-3",
        )}
        {bottom(
          "带字的图标和按钮",
          <>
            <BottomBarItem icon={InboxIcon} label="收起" className="w-13" onPress={nothing} />
            <BottomBarItem
              icon={TrashIcon}
              label="删除"
              className="w-13"
              danger
              onPress={nothing}
            />
            <Button label="主要操作" className="flex-1" onPress={nothing} />
          </>,
          "flex-row items-center gap-3 pt-2",
        )}
      </Section>
    </>
  );
}
