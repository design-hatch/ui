import { useState } from "react";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { ContextMenu, type ContextMenuItemProps } from "@/components/ui/context-menu";
import { CopyIcon, TrashIcon } from "@/components/ui/icons";
import { ListGroup, ListItem } from "@/components/ui/list";
import { PhotoCard } from "@/components/ui/photo-card";
import { SwipeAction } from "@/components/ui/swipe-action";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { ForwardIcon, PencilIcon, PinIcon, ReplyIcon, ShareIcon } from "../../sample-icons";
import { SAMPLE_IMAGE } from "../../sample-image";
import { Section } from "../../section";

const item = (
  label: string,
  icon: ContextMenuItemProps["icon"],
  more?: Partial<ContextMenuItemProps>,
): ContextMenuItemProps => ({ label, icon, onPress: () => toast.text(`点了${label}`), ...more });

const REMOVE = item("删除", TrashIcon, { danger: true });
const GROUPS = [
  [item("置顶", PinIcon), item("分享", ShareIcon), item("重命名", PencilIcon, { disabled: true })],
  [REMOVE],
];

export function ContextMenuDemo() {
  const [added, setAdded] = useState(0);
  return (
    <Section title="长按菜单">
      <ListGroup>
        <ContextMenu groups={GROUPS}>
          <ListItem title="长按列表项" value="详情" onPress={() => toast.text("打开列表项")} />
        </ContextMenu>
        <ContextMenu groups={GROUPS}>
          <SwipeAction onDelete={() => toast.text("点了删除")}>
            <ListItem title="也能左滑" onPress={() => toast.text("打开也能左滑")} />
          </SwipeAction>
        </ContextMenu>
        {added > 0 && (
          <ContextMenu key={added} groups={GROUPS} defaultOpen>
            <ListItem title="一开始就打开菜单" onPress={() => toast.text("打开列表项")} />
          </ContextMenu>
        )}
      </ListGroup>
      <Button
        variant="secondary"
        size="sm"
        label="放一条一开始就打开菜单的"
        onPress={() => setAdded(added + 1)}
      />
      <ContextMenu groups={GROUPS} framed={false}>
        <PhotoCard
          image={SAMPLE_IMAGE}
          title="长按图文卡片"
          description="补充说明文字"
          tag="标签"
          onPress={() => toast.text("打开图文卡片")}
        />
      </ContextMenu>
      <ContextMenu
        framed={false}
        className="max-w-[75%] self-end"
        groups={[[item("复制", CopyIcon), item("回复", ReplyIcon), item("转发", ForwardIcon)]]}
      >
        <View className="rounded-ui-2xl bg-ui-brand-solid px-4 py-3">
          <Text className="text-ui-lg text-ui-brand-on-solid">长按靠右的一句话</Text>
        </View>
      </ContextMenu>
    </Section>
  );
}
