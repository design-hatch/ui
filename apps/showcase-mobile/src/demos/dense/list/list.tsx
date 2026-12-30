import { useState } from "react";
import { View } from "react-native";
import { ListGroup, ListItem, ListRow } from "@ui/mobile-dense/list";
import { Text } from "@ui/mobile-dense/text";
import {
  LockKeyholeIcon,
  MoonIcon,
  SmartphoneIcon,
  SunIcon,
  UsersIcon,
} from "../../../sample-icons";
import { Section } from "../../../section";

const THEMES = [
  { title: "跟随系统", icon: SmartphoneIcon },
  { title: "浅色", icon: SunIcon },
  { title: "深色", icon: MoonIcon },
];

export function ListDemo() {
  const [theme, setTheme] = useState("跟随系统");
  return (
    <>
      <Section title="列表">
        {/* 列表左右铺满，抵掉示例页的边距 */}
        <View className="-mx-4 gap-6">
          <ListGroup title="外观" footer="选择后立即生效。">
            {THEMES.map((item) => (
              <ListItem
                key={item.title}
                {...item}
                selected={theme === item.title}
                trailing={theme === item.title ? undefined : null}
                onPress={() => setTheme(item.title)}
              />
            ))}
          </ListGroup>
          <ListGroup title="成员">
            <ListItem
              leading={<Initial text="林" />}
              title="林晓"
              description="上午 10:24 加入"
              onPress={() => {}}
            />
            <ListItem
              leading={<Initial text="周" />}
              title="周远"
              description="昨天加入"
              onPress={() => {}}
            />
          </ListGroup>
          <ListGroup title="通知">
            <Notice unread title="集合时间有变化" time="08:12">
              周末徒步改到 09:00 出发
            </Notice>
            <Notice title="资料已更新" time="昨天">
              新增 2 个文件
            </Notice>
          </ListGroup>
          <ListGroup>
            <ListItem icon={UsersIcon} title="谁可以加入" value="所有人" onPress={() => {}} />
            <ListItem
              icon={LockKeyholeIcon}
              title="不可用"
              value="详情"
              disabled
              onPress={() => {}}
            />
            <ListItem title="版本" value="1.0.0" />
            <ListItem title="我排在第几个" value="第 3 个" valueTone="brand" />
            <ListItem title="24 小时以内" value="退一半" valueTone="strong" />
            <ListItem
              icon={UsersIcon}
              title="一段很长很长的标题，用来检查放不下时末尾是不是省略号"
              description="说明也很长，同样只占一行，放不下的部分换成省略号，不会把这一行撑高"
              value="一段很长的尾部文字"
              onPress={() => {}}
            />
          </ListGroup>
        </View>
      </Section>
      <Section title="用 classNames 改局部的样子">
        <View className="-mx-4">
          <ListGroup
            title="积分"
            classNames={{
              title: "font-dense-semibold text-dense-md text-dense-text-primary",
              background: "bg-dense-bg-sunken",
            }}
          >
            <ListItem
              title="本月获得"
              value="+120"
              classNames={{
                box: "min-h-dense-row-lg px-6",
                title: "font-dense-regular",
                value: "font-dense-bold text-dense-lg text-dense-success-text",
              }}
            />
          </ListGroup>
        </View>
      </Section>
    </>
  );
}

function Initial({ text }: { text: string }) {
  return (
    <View className="h-8 w-8 items-center justify-center rounded-dense-control bg-dense-bg-sunken">
      <Text className="font-dense-medium text-dense-sm text-dense-text-secondary">{text}</Text>
    </View>
  );
}

/** 一条通知：行的内容自己排，用 ListRow */
function Notice({
  title,
  time,
  unread = false,
  children,
}: {
  title: string;
  time: string;
  unread?: boolean;
  children: string;
}) {
  return (
    <ListRow
      tall
      onPress={() => {}}
      leading={
        <View
          // 只写名称，不单独成一站，整行会一起念
          accessibilityLabel={unread ? "未读" : undefined}
          className={unread ? "h-2 w-2 rounded-full bg-dense-border-selected" : "h-2 w-2"}
        />
      }
      trailing={<Text className="text-dense-xs text-dense-text-secondary">{time}</Text>}
    >
      <Text
        numberOfLines={1}
        className={
          unread
            ? "font-dense-semibold text-dense-md text-dense-text-primary"
            : "font-dense-medium text-dense-md text-dense-text-primary"
        }
      >
        {title}
      </Text>
      <Text numberOfLines={1} className="text-dense-xs text-dense-text-secondary">
        {children}
      </Text>
    </ListRow>
  );
}
