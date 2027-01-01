import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Avatar, AvatarGroup } from "@ui/mobile-soft/avatar";
import { Button } from "@ui/mobile-soft/button";
import { Card } from "@ui/mobile-soft/card";
import { Chip } from "@ui/mobile-soft/chip";
import { DescriptionItem, DescriptionList } from "@ui/mobile-soft/description-list";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { EllipsisIcon } from "@ui/mobile-soft/icons";
import { ImageFill } from "@ui/mobile-soft/image-fill";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { SearchField } from "@ui/mobile-soft/search-field";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { TextField } from "@ui/mobile-soft/text-field";
import { SAMPLE_IMAGE } from "../../sample-image";
import { Section } from "../../section";
import { Axis, Case } from "../matrix";

const nothing = () => {};

type State = "panel" | "press" | "selected" | "disabled";

const STATES = [
  { value: "panel", label: "面板" },
  { value: "press", label: "能点" },
  { value: "selected", label: "选中" },
  { value: "disabled", label: "禁用" },
] as const;

/** 卡片的四个位置各放不放：上边的图、主体、底下一行、右下角的操作 */
const SLOTS = [
  { header: false, footer: false, actions: false },
  { header: false, footer: true, actions: false },
  { header: false, footer: false, actions: true },
  { header: false, footer: true, actions: true },
  { header: true, footer: false, actions: false },
  { header: true, footer: true, actions: false },
  { header: true, footer: false, actions: true },
  { header: true, footer: true, actions: true },
];

const picture = (
  <View className="h-20">
    <ImageFill source={SAMPLE_IMAGE} />
  </View>
);

function Body({ title = "标题", lines = 1 }: { title?: string; lines?: number }) {
  return (
    <>
      <Text tone="primary" numberOfLines={lines} className="text-soft-lg font-soft-semibold">
        {title}
      </Text>
      <Text tone="secondary" numberOfLines={2} className="text-soft-sm">
        说明文字，最多两行
      </Text>
    </>
  );
}

/**
 * 卡片的四个位置各放不放，一共八种，两张一排；再往主体里放输入框、筛选标签、列表分组、描述列表。
 * 换成能点、选中、禁用再看：按住时整张变深，右下角的操作不跟着；禁用时带 tone 的文字变淡
 */
export function InCardsMatrix() {
  const [state, setState] = useState<State>("press");
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState(true);
  const disabled = state === "disabled";
  const card = {
    onPress: state === "panel" ? undefined : nothing,
    selected: state === "selected",
    disabled,
  };
  const more = <IconButton size="sm" icon={EllipsisIcon} onPress={nothing} />;
  const pairs: ReactNode[] = [];
  for (let index = 0; index < SLOTS.length; index += 2)
    pairs.push(
      <View key={index} className="flex-row gap-3">
        {SLOTS.slice(index, index + 2).map(({ header, footer, actions }, at) => (
          <Card
            key={at}
            {...card}
            className="flex-1"
            testID={index + at === 3 ? "hold-card" : undefined}
            header={header ? picture : undefined}
            footer={
              footer ? (
                <Text tone="tertiary" numberOfLines={1} className="shrink text-soft-xs">
                  底下一行
                </Text>
              ) : undefined
            }
            actions={actions ? more : undefined}
          >
            <Body />
          </Card>
        ))}
      </View>,
    );
  return (
    <Section title="卡片 × 四个位置">
      <Axis label="状态" items={STATES} value={state} onValueChange={setState} />
      <Case label="上边的图、底下一行、右下角的操作，各放不放">
        <View className="gap-3">{pairs}</View>
      </Case>
      <Case label="底下一行放几样，标题很长">
        <Card
          {...card}
          footer={
            <>
              <AvatarGroup max={3} total={12}>
                <Avatar size="sm" name="甲" />
                <Avatar size="sm" name="乙" />
                <Avatar size="sm" name="丙" />
              </AvatarGroup>
              <Tag label="标签" tone="success" />
              <Text tone="tertiary" numberOfLines={1} className="shrink text-soft-xs">
                后面的小字很长很长很长很长很长很长
              </Text>
            </>
          }
          actions={more}
        >
          <Body title="标题很长很长很长很长很长很长很长很长很长很长很长很长很长" lines={2} />
        </Card>
      </Case>
      <Case label="主体里放输入框、筛选标签、列表分组、描述列表：自己换成凹陷底色">
        <Card {...card} onPress={undefined} classNames={{ content: "gap-3" }}>
          <TextField label="文本框" value={text} onChangeText={setText} />
          <SearchField
            placeholder="搜索框"
            value={query}
            onChangeText={setQuery}
            cancelable={false}
          />
          <View className="flex-row flex-wrap gap-2">
            <Chip label="选中的" selected={chip} onPress={() => setChip(!chip)} />
            <Chip label="没选的" onPress={nothing} />
          </View>
          <ListGroup>
            <ListItem title="列表分组" value="第一行" onPress={nothing} />
            <ListItem title="第二行" onPress={nothing} />
          </ListGroup>
          <DescriptionList>
            <DescriptionItem label="描述列表" value="第一行" />
            <DescriptionItem label="第二行" value="内容" />
          </DescriptionList>
          <View className="flex-row gap-3">
            <Button variant="secondary" label="次要" className="flex-1" onPress={nothing} />
            <Button label="主要" className="flex-1" onPress={nothing} />
          </View>
        </Card>
      </Case>
    </Section>
  );
}
