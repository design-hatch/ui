import { useState } from "react";
import { InboxIcon, LockIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem, ListRow } from "@ui/mobile-soft/list";
import { Switch } from "@ui/mobile-soft/switch";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { MediaItem } from "../../components/media-item";
import { Initial, Thumbnail } from "../../list-leading";
import { Section } from "../../section";
import { UnreadRow } from "../../unread-row";

export function ListDemo() {
  const [choice, setChoice] = useState("最新");
  const [on, setOn] = useState(true);
  const iconColor = useColor("text-secondary");
  return (
    <Section title="列表">
      <ListGroup title="排序方式" footer="只影响这台设备。">
        {["最新", "最早"].map((item) => (
          <ListItem
            key={item}
            title={item}
            selected={choice === item}
            onPress={() => setChoice(item)}
          />
        ))}
      </ListGroup>
      <ListGroup divider={50}>
        <UnreadRow
          leading={<InboxIcon size={22} color={iconColor} />}
          title="消息"
          unread={3}
          onPress={() => {}}
        />
        <ListItem
          icon={LockIcon}
          title="隐私"
          description="谁可以看到我的内容"
          value="所有人"
          onPress={() => {}}
        />
        <ListItem icon={LockIcon} title="不可用" value="详情" disabled onPress={() => {}} />
      </ListGroup>
      <ListGroup>
        <ListItem
          title="自动下载"
          description="只在无线网络下"
          trailing={<Switch label="自动下载" value={on} onValueChange={setOn} />}
        />
        <ListItem title="版本" value="1.0.0" />
      </ListGroup>
      <ListGroup
        title="用类名定制"
        footer="圆角、底色和字都是传进来的。"
        classNames={{
          shape: "rounded-soft-md",
          background: "bg-soft-brand-muted shadow-none",
          title: "font-soft-bold text-soft-brand-text",
          footer: "text-center",
        }}
      >
        <ListItem
          title="加粗的标题"
          value="品牌色"
          onPress={() => {}}
          classNames={{ title: "font-soft-bold", value: "text-soft-brand-text", box: "min-h-18" }}
        />
      </ListGroup>
      <ListGroup title="尾部文字强调">
        <ListItem title="活动开始 24 小时前" value="全部退回" />
        <ListItem title="24 小时以内" value="退一半" valueTone="strong" />
        <ListItem title="我排在第几个" value="第 3 个" valueTone="brand" />
      </ListGroup>
      {/* 前面放图标以外的东西：应用用 ListRow 自己拼一个，分割线缩进多少跟着传 */}
      <ListGroup title="应用自己拼的行" divider={68}>
        <UnreadRow
          leading={<Initial text="名" />}
          title="标题文字"
          description="补充说明文字"
          unread
          onPress={() => {}}
        />
        <MediaItem
          leading={<Thumbnail />}
          title="一段很长很长的标题，用来检查放不下时末尾是不是省略号"
          value="详情"
          onPress={() => {}}
        />
      </ListGroup>
      {/* 直接用 ListRow：三个位置放什么都行。带 tone 的文字在行禁用时自己变淡 */}
      <ListGroup title="行里自己放内容">
        <ListRow trailing={<Tag label="新" tone="brand" />} onPress={() => {}}>
          <Text tone="primary" numberOfLines={1} className="text-soft-lg">
            右边放标签
          </Text>
        </ListRow>
        <ListRow tall disabled onPress={() => {}}>
          <Text tone="primary" numberOfLines={1} className="text-soft-lg">
            禁用的行
          </Text>
          <Text tone="secondary" numberOfLines={1} className="text-soft-sm">
            里面的字跟着变淡
          </Text>
        </ListRow>
      </ListGroup>
    </Section>
  );
}
