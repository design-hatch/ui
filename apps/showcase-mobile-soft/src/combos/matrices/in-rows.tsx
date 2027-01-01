import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Badge } from "@ui/mobile-soft/badge";
import { Button } from "@ui/mobile-soft/button";
import { Card } from "@ui/mobile-soft/card";
import { useToneColor } from "@ui/mobile-soft/environment";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { CheckIcon, ChevronRightIcon, EllipsisIcon, InboxIcon } from "@ui/mobile-soft/icons";
import { Image } from "@ui/mobile-soft/image";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { ListGroup, ListRow } from "@ui/mobile-soft/list";
import { OptionRow } from "@ui/mobile-soft/option-row";
import { Stepper } from "@ui/mobile-soft/stepper";
import { Switch } from "@ui/mobile-soft/switch";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { TextButton } from "@ui/mobile-soft/text-button";
import { SAMPLE_IMAGE } from "../../sample-image";
import { Section } from "../../section";
import { Axis, Case } from "../matrix";

const nothing = () => {};

/** 跟着行变的图标：行禁用时变淡 */
function ToneIcon({ icon: Icon, size = 22 }: { icon: IconComponent; size?: number }) {
  return <Icon size={size} color={useToneColor("secondary")} />;
}

function Chevron() {
  return <ToneIcon icon={ChevronRightIcon} size={20} />;
}

/** 行的前面放什么，和分割线从哪开始：留白 16，加上前置的宽和 12 的间隔 */
const LEADINGS: { name: string; divider: number; node?: ReactNode }[] = [
  { name: "前面不放", divider: 16 },
  { name: "前面放图标", divider: 50, node: <ToneIcon icon={InboxIcon} /> },
  {
    name: "前面放头像，带角标",
    divider: 68,
    node: <Avatar name="头像" badge={<Badge tone="success" />} badgePosition="bottom" />,
  },
  {
    name: "前面放图片",
    divider: 68,
    node: <Image source={SAMPLE_IMAGE} ratio="1:1" className="w-10 rounded-soft-lg" />,
  },
];

type State = "press" | "still" | "disabled";

const STATES = [
  { value: "press", label: "能点" },
  { value: "still", label: "不能点" },
  { value: "disabled", label: "禁用" },
] as const;

const PLACES = [
  { value: "page", label: "页面上" },
  { value: "card", label: "卡片里" },
] as const;

/** 后面放的东西一行一种：文字、箭头、标签、角标、开关、按钮、文字操作、图标按钮、步进器 */
function Rows({ id, leading, state }: { id: number; leading?: ReactNode; state: State }) {
  const [on, setOn] = useState(true);
  const [count, setCount] = useState(1);
  const disabled = state === "disabled";
  const row = { leading, disabled, onPress: state === "still" ? undefined : nothing };
  const line = (text: string) => (
    <Text tone="primary" numberOfLines={1} className="text-soft-lg">
      {text}
    </Text>
  );
  return (
    <>
      <ListRow {...row}>{line("后面不放")}</ListRow>
      <ListRow
        {...row}
        trailing={
          <>
            <Text tone="secondary" className="text-soft-md">
              文字
            </Text>
            <Chevron />
          </>
        }
      >
        {line("文字和箭头")}
      </ListRow>
      <ListRow
        {...row}
        tall
        trailing={
          <>
            <Tag label="标签" tone="brand" />
            <Chevron />
          </>
        }
      >
        {line("两行，后面是标签")}
        <Text tone="secondary" numberOfLines={1} className="text-soft-sm">
          第二行的说明
        </Text>
      </ListRow>
      <ListRow
        {...row}
        tall
        testID={`hold-row-${id}`}
        trailing={
          <View className="items-end gap-1">
            <Text tone="tertiary" className="text-soft-xs">
              09:41
            </Text>
            <Badge count={12} />
          </View>
        }
      >
        {line("两行，后面上下两样")}
        <Text tone="secondary" numberOfLines={1} className="text-soft-sm">
          最浅的那行小字，按住时加深
        </Text>
      </ListRow>
      <ListRow {...row} trailing={<Switch value={on} onValueChange={setOn} />}>
        {line("开关")}
      </ListRow>
      <ListRow {...row} trailing={<Button size="sm" variant="secondary" label="按钮" />}>
        {line("按钮")}
      </ListRow>
      <ListRow {...row} trailing={<TextButton label="文字操作" onPress={nothing} />}>
        {line("文字操作")}
      </ListRow>
      <ListRow {...row} trailing={<IconButton size="sm" icon={EllipsisIcon} onPress={nothing} />}>
        {line("图标按钮")}
      </ListRow>
      <ListRow {...row} trailing={<Stepper value={count} onChange={setCount} />}>
        {line("步进器")}
      </ListRow>
      <ListRow
        {...row}
        tall
        trailing={
          <>
            <Text tone="secondary" numberOfLines={1} className="max-w-[50%] shrink text-soft-md">
              后面的文字也很长很长很长
            </Text>
            <Chevron />
          </>
        }
      >
        {line("标题很长很长很长很长很长很长很长很长")}
        <Text tone="secondary" numberOfLines={1} className="text-soft-sm">
          说明也很长很长很长很长很长很长很长很长很长很长
        </Text>
      </ListRow>
    </>
  );
}

const OPTIONS = ["选项一", "选项二", "选项名字很长很长很长很长很长很长很长很长很长很长很长很长"];

function Options({ state }: { state: State }) {
  const [picked, setPicked] = useState("选项一");
  const check = useColor("brand-text");
  const disabled = state === "disabled";
  const press = (option: string) => (state === "still" ? undefined : () => setPicked(option));
  return (
    <View className="gap-1 rounded-soft-2xl bg-soft-bg-surface p-2 shadow-soft-sm">
      {OPTIONS.map((option) => (
        <OptionRow
          key={option}
          selected={picked === option}
          disabled={disabled}
          trailing={picked === option && <CheckIcon size={20} color={check} />}
          onPress={press(option)}
          testID={option === "选项二" ? "hold-option" : undefined}
        >
          {option}
        </OptionRow>
      ))}
      <OptionRow
        icon={InboxIcon}
        selected={picked === "图标"}
        disabled={disabled}
        trailing={<Badge count={12} />}
        onPress={press("图标")}
      >
        前面图标，后面角标
      </OptionRow>
      <OptionRow
        leading={<Avatar size="sm" name="头像" />}
        selected={picked === "头像"}
        disabled={disabled}
        trailing={
          <Text tone="secondary" className="text-soft-sm">
            36
          </Text>
        }
        onPress={press("头像")}
      >
        前面头像，后面数量
      </OptionRow>
    </View>
  );
}

/**
 * 列表行的前面和后面一样样换：前面四种一组一种，后面十种一行一种。再换能不能点和放在哪里。
 * 按住一行看按下的样子：最浅的小字会加深；后面放了能点的控件时，点控件不会点到行
 */
export function InRowsMatrix() {
  const [state, setState] = useState<State>("press");
  const [place, setPlace] = useState<"page" | "card">("page");
  const groups = LEADINGS.map(({ name, divider, node }, index) => (
    <Case key={name} label={name}>
      <ListGroup divider={divider}>
        <Rows id={index} leading={node} state={state} />
      </ListGroup>
    </Case>
  ));
  return (
    <Section title="行 × 前后放的东西">
      <Axis label="状态" items={STATES} value={state} onValueChange={setState} />
      <Axis label="位置" items={PLACES} value={place} onValueChange={setPlace} />
      {place === "card" ? <Card classNames={{ content: "gap-4" }}>{groups}</Card> : groups}
      <Case label="选项行">
        <Options state={state} />
      </Case>
    </Section>
  );
}
