import { type ComponentRef, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@ui/mobile-soft/button";
import { UserIcon } from "@ui/mobile-soft/icons";
import { Overlay } from "@ui/mobile-soft/overlay";
import { TabBar, TabPages } from "@ui/mobile-soft/tab-bar";
import { Text } from "@ui/mobile-soft/text";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { Badge } from "@ui/mobile-soft/badge";
import { InPage } from "../../pane";
import { CalendarIcon, CompassIcon, HouseIcon, MessageIcon } from "../../sample-icons";
import { Section } from "../../section";

const HOME = { value: "home", label: "首页", icon: HouseIcon };
const FIND = { value: "find", label: "发现", icon: CompassIcon };
const CHAT = { value: "chat", label: "消息", icon: MessageIcon };
const PLAN = { value: "plan", label: "日程", icon: CalendarIcon };
const MINE = { value: "mine", label: "我的", icon: UserIcon };

const PAGES = [HOME, FIND, { ...CHAT, unread: 3 }, { ...MINE, unread: true }];

/** 整页看：悬浮在内容上方，换页时新页面顺着方向进来，再点一次当前这一项回到顶部 */
function Page({ onClose }: { onClose: () => void }) {
  const [value, setValue] = useState("home");
  const scrollers = useRef<Record<string, ComponentRef<typeof ScrollView> | null>>({});
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const label = (page: string) => PAGES.find((item) => item.value === page)?.label ?? "";
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar size="lg" title={label(value)} />
      <TabPages values={PAGES.map((item) => item.value)} value={value} className="flex-1">
        {(page) => (
          <ScrollView
            ref={(node) => {
              scrollers.current[page] = node;
            }}
            // 标签栏高 72，再往上留 16
            contentContainerStyle={{
              ...sides,
              gap: 12,
              paddingTop: 16,
              paddingBottom: insets.bottom + 88,
            }}
          >
            {Array.from({ length: 20 }, (_, index) => (
              <View key={index} className="rounded-soft-2xl bg-soft-bg-surface p-4 shadow-soft-sm">
                <Text className="text-soft-md text-soft-text-primary">
                  {label(page)} · 第 {index + 1} 条内容
                </Text>
              </View>
            ))}
            <Button variant="secondary" label="关闭" onPress={onClose} />
          </ScrollView>
        )}
      </TabPages>
      <TabBar
        items={PAGES}
        value={value}
        onValueChange={setValue}
        onReselect={(page) => scrollers.current[page]?.scrollTo({ y: 0 })}
        className="absolute inset-x-0 bottom-0"
      />
    </View>
  );
}

export function TabBarDemo() {
  const [open, setOpen] = useState(false);
  const [three, setThree] = useState("home");
  const [four, setFour] = useState("chat");
  const [five, setFive] = useState("mine");
  const close = () => setOpen(false);
  return (
    <>
      <Section title="底部标签栏">
        <View className="flex-row">
          <Button variant="elevated" label="整页看" onPress={() => setOpen(true)} />
        </View>
        <InPage>
          <View className="-mx-4 gap-4">
            <TabBar
              items={[HOME, { ...CHAT, badge: <Badge count={3} /> }, MINE]}
              value={three}
              onValueChange={setThree}
            />
            <TabBar
              items={[
                HOME,
                FIND,
                { ...CHAT, badge: <Badge count={120} /> },
                { ...MINE, badge: <Badge /> },
              ]}
              value={four}
              onValueChange={setFour}
            />
            <TabBar
              items={[
                HOME,
                FIND,
                { ...CHAT, badge: <Badge count={3} /> },
                PLAN,
                { ...MINE, badge: <Badge /> },
              ]}
              value={five}
              onValueChange={setFive}
            />
          </View>
        </InPage>
      </Section>
      <Overlay visible={open} onDismiss={close}>
        {() => <Page onClose={close} />}
      </Overlay>
    </>
  );
}
