import { Fragment, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "@ui/mobile-soft/bottom-sheet";
import { Button } from "@ui/mobile-soft/button";
import { Divider } from "@ui/mobile-soft/divider";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { LocateButton } from "../../components/locate-button";
import { SnapSheet } from "@ui/mobile-soft/snap-sheet";
import { Overlay } from "@ui/mobile-soft/overlay";
import { Text } from "@ui/mobile-soft/text";
import { TextField } from "@ui/mobile-soft/text-field";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { TextButton } from "@ui/mobile-soft/text-button";
import { SampleMap } from "../../sample-map";
import { Section } from "../../section";

type OpenSheet =
  | "basic"
  | "action"
  | "list"
  | "mixed"
  | "reset"
  | "long"
  | "input"
  | "choose"
  | "map"
  | "custom"
  | null;

const SORTS = ["综合排序", "距离最近", "最新发布"];

/** 地图上的弹层：分三档停，定位按钮跟着它走 */
function MapPage({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(true);
  const height = useSharedValue(0);
  const follow = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.max(insets.bottom + 8, height.get() + 12) }],
  }));
  return (
    <View className="flex-1 bg-soft-bg-page">
      <View className="absolute inset-0">
        <SampleMap area="320 540 375 812" />
      </View>
      <TopBar
        surface="image"
        leading={<TopBarBack onPress={onClose} />}
        className="absolute inset-x-0 top-0"
      />
      <View className="items-center" style={{ paddingTop: insets.top + 64 }}>
        <Button
          variant="elevated"
          size="sm"
          label={visible ? "收起弹层" : "显示弹层"}
          onPress={() => setVisible(!visible)}
        />
      </View>
      <Animated.View style={[{ position: "absolute", right: 16, bottom: 0 }, follow]}>
        <LocateButton state="active" />
      </Animated.View>
      <SnapSheet
        title="附近的地点"
        // 正好四行：一行 80，中间三条分割线
        half={80 * 4 + 3}
        top={insets.top + 56 + 72}
        visible={visible}
        height={height}
        testID="map-sheet"
      >
        {Array.from({ length: 16 }, (_, index) => (
          <Fragment key={index}>
            {index > 0 && <Divider inset={16} />}
            <ListItem title={`第 ${index + 1} 个地点`} description={`步行 ${index + 3} 分钟`} />
          </Fragment>
        ))}
      </SnapSheet>
    </View>
  );
}

export function BottomSheetDemo() {
  const [open, setOpen] = useState<OpenSheet>(null);
  const [sort, setSort] = useState(SORTS[0]);
  const [name, setName] = useState("会议记录");
  const close = () => setOpen(null);
  const sorts = SORTS.map((item) => (
    <ListItem
      key={item}
      title={item}
      selected={item === sort}
      trailing={item === sort ? undefined : null}
      onPress={() => setSort(item)}
    />
  ));
  return (
    <>
      <Section title="底部弹层">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="只有内容" onPress={() => setOpen("basic")} />
          <Button variant="elevated" label="带底部按钮" onPress={() => setOpen("action")} />
          <Button variant="elevated" label="只放列表" onPress={() => setOpen("list")} />
          <Button variant="elevated" label="文字和列表" onPress={() => setOpen("mixed")} />
          <Button variant="elevated" label="带重置" onPress={() => setOpen("reset")} />
          <Button variant="elevated" label="内容很长" onPress={() => setOpen("long")} />
          <Button variant="elevated" label="带输入" onPress={() => setOpen("input")} />
          <Button variant="elevated" label="必须选一个" onPress={() => setOpen("choose")} />
          <Button variant="elevated" label="地图上" onPress={() => setOpen("map")} />
          <Button variant="elevated" label="用类名定制" onPress={() => setOpen("custom")} />
        </View>
      </Section>

      <BottomSheet visible={open === "basic"} onClose={close} title="弹层标题">
        <Text className="text-soft-md text-soft-text-secondary">
          放补充内容或少量选项，下拉、点遮罩或点关闭都能收起。
        </Text>
      </BottomSheet>
      <BottomSheet
        visible={open === "action"}
        onClose={close}
        title="确认信息"
        actions={
          <>
            <Button variant="secondary" label="取消" onPress={close} />
            <Button label="确定" onPress={close} />
          </>
        }
      >
        <Text className="text-soft-md text-soft-text-secondary">
          两个按钮左右各一半，主要的放右边。
        </Text>
      </BottomSheet>
      <BottomSheet visible={open === "list"} onClose={close} title="排序" padded={false}>
        <ListGroup plain className="pb-4 pt-2">
          {sorts}
        </ListGroup>
      </BottomSheet>
      <BottomSheet
        visible={open === "mixed"}
        onClose={close}
        title="排序"
        actions={<Button label="确定" onPress={close} />}
      >
        <Text className="text-soft-md text-soft-text-secondary">只影响这一次的结果。</Text>
        <ListGroup>{sorts}</ListGroup>
      </BottomSheet>
      <BottomSheet
        visible={open === "reset"}
        onClose={close}
        title="筛选"
        actions={<Button label="查看 12 个结果" onPress={close} />}
        trailing={
          <TextButton
            size="lg"
            label="重置"
            className="min-h-soft-control-lg justify-center px-3"
            onPress={() => setSort(SORTS[0])}
          />
        }
      >
        <Text className="text-soft-md text-soft-text-secondary">当前排序：{sort}</Text>
      </BottomSheet>
      <BottomSheet
        visible={open === "long"}
        onClose={close}
        title="内容很长"
        actions={<Button label="知道了" onPress={close} />}
      >
        {Array.from({ length: 30 }, (_, index) => (
          <Text key={index} className="text-soft-md text-soft-text-primary">
            第 {index + 1} 条，超出的部分在里面滚动
          </Text>
        ))}
      </BottomSheet>
      <BottomSheet
        visible={open === "input"}
        onClose={close}
        title="重命名"
        actions={<Button label="保存" onPress={close} disabled={name.trim() === ""} />}
      >
        <TextField label="名称" value={name} onChangeText={setName} />
      </BottomSheet>
      <BottomSheet
        visible={open === "choose"}
        title="必须选一个"
        actions={
          <>
            <Button variant="secondary" label="不同意" onPress={close} />
            <Button label="同意并继续" onPress={close} />
          </>
        }
      >
        <Text className="text-soft-md text-soft-text-secondary">
          没有关闭按钮，点遮罩、下拉都不会收起。
        </Text>
      </BottomSheet>
      <BottomSheet
        visible={open === "custom"}
        onClose={close}
        title="定制的弹层"
        classNames={{
          panel: "rounded-t-soft-lg bg-soft-bg-sunken",
          header: "pl-6",
          title: "text-soft-brand-text",
          content: "px-6",
          actions: "px-6",
        }}
        actions={<Button label="知道了" onPress={close} />}
      >
        <Text className="text-soft-md text-soft-text-secondary">
          圆角、底色、标题颜色和左右留白都是传进来的。
        </Text>
      </BottomSheet>
      <Overlay visible={open === "map"} onDismiss={close}>
        {() => <MapPage onClose={close} />}
      </Overlay>
    </>
  );
}
