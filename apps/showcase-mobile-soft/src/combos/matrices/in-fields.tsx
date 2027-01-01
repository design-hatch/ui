import { type ReactNode, useState } from "react";
import { Badge } from "@ui/mobile-soft/badge";
import { Card } from "@ui/mobile-soft/card";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { CloseIcon, SearchIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { Spinner } from "@ui/mobile-soft/spinner";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { TextButton } from "@ui/mobile-soft/text-button";
import { TextField } from "@ui/mobile-soft/text-field";
import { Section } from "../../section";
import { Axis, Case } from "../matrix";

const nothing = () => {};

type State = "empty" | "filled" | "error" | "disabled";

const STATES = [
  { value: "empty", label: "空" },
  { value: "filled", label: "已填" },
  { value: "error", label: "出错" },
  { value: "disabled", label: "禁用" },
] as const;

const PLACES = [
  { value: "page", label: "页面上" },
  { value: "card", label: "卡片里" },
] as const;

function Loading() {
  return <Spinner size={20} color={useColor("brand-solid")} />;
}

/** 框里前面放的：一个图标、一段文字 */
const LEADINGS: { name: string; icon?: typeof SearchIcon; node?: ReactNode }[] = [
  { name: "前面不放" },
  { name: "前面放图标", icon: SearchIcon },
  {
    name: "前面放文字",
    node: (
      <Text tone="primary" className="text-soft-lg">
        +00
      </Text>
    ),
  },
];

/** 框里后面放的：文字操作、图标按钮、单位、转圈、标签、角标 */
const TRAILINGS: { name: string; node?: ReactNode }[] = [
  { name: "后面不放" },
  { name: "文字操作", node: <TextButton label="文字操作" onPress={nothing} /> },
  { name: "图标按钮", node: <IconButton size="sm" icon={CloseIcon} onPress={nothing} /> },
  {
    name: "单位",
    node: (
      <Text tone="secondary" className="text-soft-md">
        单位
      </Text>
    ),
  },
  { name: "转圈", node: <Loading /> },
  { name: "标签", node: <Tag label="标签" tone="success" /> },
  { name: "角标", node: <Badge count={3} /> },
];

function Fields({ state }: { state: State }) {
  const [texts, setTexts] = useState<Record<string, string>>({});
  return LEADINGS.map((leading) => (
    <Case key={leading.name} label={leading.name}>
      {TRAILINGS.map((trailing) => {
        const key = `${leading.name}${trailing.name}`;
        const filled = state !== "empty";
        return (
          <TextField
            key={key}
            label={trailing.name}
            value={texts[key] ?? (filled ? "填好的内容很长很长很长很长很长很长很长" : "")}
            onChangeText={(text) => setTexts({ ...texts, [key]: text })}
            icon={leading.icon}
            leading={leading.node}
            trailing={trailing.node}
            error={state === "error" ? "出错时的说明" : undefined}
            disabled={state === "disabled"}
          />
        );
      })}
    </Case>
  ));
}

/**
 * 文本框里前面三种、后面七种一样样换，再换空、已填、出错、禁用和放在哪里。
 * 内容很长时不会挤掉后面放的；禁用时前后带 tone 的文字、文字操作跟着变灰
 */
export function InFieldsMatrix() {
  const [state, setState] = useState<State>("empty");
  const [place, setPlace] = useState<"page" | "card">("page");
  // 换状态时重新来过，手动输入的不留着
  const fields = <Fields key={state} state={state} />;
  return (
    <Section title="输入框 × 前后放的东西">
      <Axis label="状态" items={STATES} value={state} onValueChange={setState} />
      <Axis label="位置" items={PLACES} value={place} onValueChange={setPlace} />
      {place === "card" ? <Card classNames={{ content: "gap-3" }}>{fields}</Card> : fields}
    </Section>
  );
}
