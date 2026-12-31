import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-dense/button";
import { ListGroup, ListItem } from "@ui/mobile-dense/list";
import { closeSwipeAction, SwipeAction } from "@ui/mobile-dense/swipe-action";
import { Text } from "@ui/mobile-dense/text";
import { FolderIcon, MailOpenIcon, PinIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const ROWS = [
  { title: "一个操作", names: [] },
  { title: "两个操作", names: ["已读"] },
  { title: "三个操作", names: ["已读", "置顶"] },
];

export function SwipeActionDemo() {
  const [removed, setRemoved] = useState<string[]>([]);
  const [last, setLast] = useState("还没有点");
  const read = { icon: MailOpenIcon, label: "已读", onPress: () => setLast("点了已读") };
  const pin = {
    icon: PinIcon,
    label: "置顶",
    tone: "brand",
    onPress: () => setLast("点了置顶"),
  } as const;
  return (
    <Section title="左滑操作">
      <View onTouchStart={closeSwipeAction} className="gap-3">
        <Text className="text-dense-sm text-dense-text-secondary">{last}</Text>
        {/* 列表左右铺满，抵掉示例页的边距 */}
        <ListGroup title="往左滑，滑到底是确认删除" className="-mx-4">
          {ROWS.filter(({ title }) => !removed.includes(title)).map(({ title, names }) => (
            <SwipeAction
              key={title}
              actions={[read, pin].filter(({ label }) => names.includes(label))}
              onDelete={() => setRemoved([...removed, title])}
            >
              <ListItem
                icon={FolderIcon}
                title={title}
                description="上午 10:24"
                onPress={() => setLast(`打开${title}`)}
              />
            </SwipeAction>
          ))}
          <SwipeAction actions={[read]} onDelete={() => setLast("点了删除")} defaultStage="open">
            <ListItem title="一开始就展开" onPress={() => setLast("打开一开始就展开")} />
          </SwipeAction>
          <SwipeAction actions={[read, pin]}>
            <ListItem title="没有删除" onPress={() => setLast("打开没有删除")} />
          </SwipeAction>
          <SwipeAction
            actions={[read]}
            onDelete={async () => {
              setLast("没删成");
              throw new Error("示例里故意失败");
            }}
          >
            <ListItem title="删不掉，会恢复原样" onPress={() => setLast("打开删不掉")} />
          </SwipeAction>
          <SwipeAction actions={[read]} disabled>
            <ListItem title="不能左滑" onPress={() => setLast("打开不能左滑")} />
          </SwipeAction>
        </ListGroup>
        {removed.length > 0 && (
          <Button variant="ghost" size="sm" label="恢复" onPress={() => setRemoved([])} />
        )}
      </View>
    </Section>
  );
}
