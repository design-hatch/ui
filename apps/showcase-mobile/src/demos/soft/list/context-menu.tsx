import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { ContextMenu, type ContextMenuItemProps } from "@ui/mobile-soft/context-menu";
import { CopyIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { PhotoCard } from "@ui/mobile-soft/photo-card";
import { SwipeAction } from "@ui/mobile-soft/swipe-action";
import { Text } from "@ui/mobile-soft/text";
import { toast } from "@ui/mobile-soft/toast";
import { ForwardIcon, PencilIcon, PinIcon, ReplyIcon, ShareIcon } from "../../../sample-icons";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

/** 点了只弹轻提示的一项 */
const item = (
  label: string,
  icon: ContextMenuItemProps["icon"],
  state?: Pick<ContextMenuItemProps, "danger" | "disabled">,
): ContextMenuItemProps => ({ label, icon, onPress: () => toast.text(`点了${label}`), ...state });

const ITEM_GROUPS = [
  [item("置顶", PinIcon), item("分享", ShareIcon), item("重命名", PencilIcon, { disabled: true })],
  [item("删除", TrashIcon, { danger: true })],
];
const MESSAGE_GROUPS = [
  [item("复制", CopyIcon), item("回复", ReplyIcon), item("转发", ForwardIcon)],
];

export function ContextMenuDemo() {
  // 按了几次按钮。拿它当 key，每按一次都重新挂载，菜单才会再打开
  const [added, setAdded] = useState(0);
  return (
    <Section title="长按菜单">
      <ListGroup>
        <ContextMenu groups={ITEM_GROUPS}>
          <ListItem title="长按列表项" value="详情" onPress={() => toast.text("打开列表项")} />
        </ContextMenu>
        <ContextMenu groups={ITEM_GROUPS}>
          <SwipeAction onDelete={() => toast.text("点了删除")}>
            <ListItem title="也能左滑" onPress={() => toast.text("打开也能左滑")} />
          </SwipeAction>
        </ContextMenu>
        {added > 0 && (
          <ContextMenu key={added} groups={ITEM_GROUPS} defaultOpen>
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
      <ContextMenu groups={ITEM_GROUPS} framed={false}>
        <PhotoCard
          image={SAMPLE_IMAGE}
          title="长按图文卡片"
          description="补充说明文字"
          tag="标签"
          onPress={() => toast.text("打开图文卡片")}
        />
      </ContextMenu>
      <ContextMenu framed={false} className="max-w-[75%] self-end" groups={MESSAGE_GROUPS}>
        <View className="rounded-soft-2xl bg-soft-brand-solid px-4 py-3">
          <Text className="text-soft-lg text-soft-brand-on-solid">长按靠右的一句话</Text>
        </View>
      </ContextMenu>
    </Section>
  );
}
