import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { PhotoItem } from "@ui/mobile-soft/photo-item";
import { closeSwipeAction, SwipeAction } from "@ui/mobile-soft/swipe-action";
import { toast } from "@ui/mobile-soft/toast";
import { MailOpenIcon, PinIcon } from "../../../sample-icons";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

const READ = { icon: MailOpenIcon, label: "已读", onPress: () => toast.text("点了已读") };
const PIN = {
  icon: PinIcon,
  label: "置顶",
  tone: "brand",
  onPress: () => toast.text("点了置顶"),
} as const;

const ROWS = [
  { title: "一个操作", actions: [] },
  { title: "两个操作", actions: [READ] },
  { title: "三个操作", actions: [READ, PIN] },
];

export function SwipeActionDemo() {
  const [removed, setRemoved] = useState<string[]>([]);
  return (
    <Section title="左滑操作">
      <View onTouchStart={closeSwipeAction} className="gap-3">
        <ListGroup>
          {ROWS.filter(({ title }) => !removed.includes(title)).map(({ title, actions }) => (
            <SwipeAction
              key={title}
              actions={actions}
              onDelete={() => setRemoved([...removed, title])}
            >
              <ListItem
                title={title}
                description="往左滑，滑到底是确认删除"
                onPress={() => toast.text(`打开${title}`)}
              />
            </SwipeAction>
          ))}
          <SwipeAction actions={[READ]} onDelete={() => toast.text("点了删除")} defaultStage="open">
            <ListItem title="一开始就展开" onPress={() => toast.text("打开一开始就展开")} />
          </SwipeAction>
          <SwipeAction actions={[READ, PIN]}>
            <ListItem title="没有删除" onPress={() => toast.text("打开没有删除")} />
          </SwipeAction>
          <SwipeAction
            actions={[READ]}
            onDelete={async () => {
              toast.text("没删成");
              throw new Error("示例里故意失败");
            }}
          >
            <PhotoItem
              image={SAMPLE_IMAGE}
              title="删不掉"
              description="删除失败，这一行恢复原样"
              onPress={() => toast.text("打开删不掉")}
            />
          </SwipeAction>
          <SwipeAction actions={[READ]} disabled>
            <ListItem title="不能左滑" onPress={() => toast.text("打开不能左滑")} />
          </SwipeAction>
        </ListGroup>
        {removed.length > 0 && (
          <Button variant="ghost" size="sm" label="恢复" onPress={() => setRemoved([])} />
        )}
      </View>
    </Section>
  );
}
