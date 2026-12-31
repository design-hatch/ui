import { type ReactNode, useState } from "react";
import { ScrollView, View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Button } from "@ui/mobile-soft/button";
import { CloseIcon, EllipsisIcon, SearchIcon } from "@ui/mobile-soft/icons";
import { Overlay } from "@ui/mobile-soft/overlay";
import { Tabs } from "@ui/mobile-soft/tabs";
import { Text } from "@ui/mobile-soft/text";
import { LargeTitle, TopBar, TopBarHeading, type TopBarProps } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { InPage } from "../../../pane";
import { BellIcon, BookmarkIcon, Share2Icon } from "../../../sample-icons";
import { Section } from "../../../section";

const nothing = () => {};
const more = { icon: EllipsisIcon, label: "更多", onPress: nothing };

/** 示例排在页面中间，不用让出安全区；左右铺满屏幕 */
function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      <InPage>
        <View className="-mx-4">{children}</View>
      </InPage>
    </View>
  );
}

function Lines({ count }: { count: number }) {
  return (
    <View className="gap-3 px-4">
      {Array.from({ length: count }, (_, index) => (
        <View key={index} className="rounded-soft-2xl bg-soft-bg-surface p-4 shadow-soft-sm">
          <Text className="text-soft-md text-soft-text-primary">第 {index + 1} 条内容</Text>
        </View>
      ))}
    </View>
  );
}

type PageName = "page" | "large" | "tabs" | "cover";

/** 整页看：让出安全区，往上滚时换成已滚动 */
function Page({ name, onClose }: { name: PageName; onClose: () => void }) {
  const [offset, setOffset] = useState(0);
  const [tab, setTab] = useState("1");
  const [cover, setCover] = useState(true);
  const sides = useSides();
  const bars: Record<PageName, TopBarProps> = {
    page: { title: "标题", actions: [more] },
    large: { variant: "large", title: "大标题", actions: [more] },
    tabs: { variant: "root", title: "标题", actions: [more] },
    cover: cover ? { variant: "cover", actions: [more] } : { title: "图滚走以后", actions: [more] },
  };
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        {...bars[name]}
        {...(name !== "tabs" && { onBack: onClose })}
        scrolled={name === "cover" ? !cover : offset > (name === "large" ? 32 : 0)}
        className={name === "cover" ? "absolute inset-x-0 top-0" : undefined}
      >
        {name === "tabs" && (
          <Tabs
            items={[
              { value: "1", label: "推荐" },
              { value: "2", label: "附近" },
              { value: "3", label: "关注" },
            ]}
            value={tab}
            onValueChange={setTab}
          />
        )}
      </TopBar>
      <ScrollView
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          setOffset(nativeEvent.contentOffset.y);
          setCover(nativeEvent.contentOffset.y < 160);
        }}
        contentContainerStyle={{
          // 封面图铺满，这里只看顶部栏，不另外居中
          ...(name !== "cover" && sides),
          gap: 16,
          paddingTop: name === "tabs" ? 12 : 0,
          paddingBottom: 48,
        }}
      >
        {name === "large" && <LargeTitle>大标题</LargeTitle>}
        {name === "cover" && <View className="h-64 bg-soft-border-default" />}
        <Lines count={20} />
        <Button variant="secondary" label="关闭" onPress={onClose} className="mx-4" />
      </ScrollView>
    </View>
  );
}

export function TopBarDemo() {
  const [page, setPage] = useState<PageName | null>(null);
  const [keyword, setKeyword] = useState("");
  const close = () => setPage(null);
  const search = { value: keyword, onChangeText: setKeyword };
  return (
    <>
      <Section title="顶部栏">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="滚动" onPress={() => setPage("page")} />
          <Button variant="elevated" label="大标题" onPress={() => setPage("large")} />
          <Button variant="elevated" label="带标签页" onPress={() => setPage("tabs")} />
          <Button variant="elevated" label="封面图" onPress={() => setPage("cover")} />
        </View>
        <State label="二级页面">
          <TopBar title="标题" onBack={nothing} actions={[more]} />
        </State>
        <State label="二级页面，已滚动">
          <TopBar scrolled title="标题" onBack={nothing} actions={[more]} />
        </State>
        <State label="二级页面，没有右侧操作，标题很长">
          <TopBar title="标题很长，一行放不下的时候，末尾用省略号代替" onBack={nothing} />
        </State>
        <State label="二级页面，左边换成关闭">
          <TopBar
            title="标题"
            leading={{ icon: CloseIcon, label: "关闭", onPress: nothing }}
            actions={[{ ...more, disabled: true }]}
          />
        </State>
        <State label="一级页面">
          <TopBar
            variant="root"
            title="标题"
            actions={[
              { icon: SearchIcon, label: "搜索", onPress: nothing },
              { icon: BellIcon, label: "通知，有新消息", onPress: nothing, dot: true },
            ]}
          />
        </State>
        <State label="大标题">
          <TopBar variant="large" title="标题" onBack={nothing} actions={[more]} />
          <LargeTitle>标题</LargeTitle>
        </State>
        <State label="大标题，已滚动">
          <TopBar variant="large" scrolled title="标题" onBack={nothing} actions={[more]} />
        </State>
        <State label="搜索">
          <TopBar variant="search" onBack={nothing} search={search} />
        </State>
        <State label="搜索，放在白色页面上，已滚动">
          <TopBar variant="search" surface scrolled onBack={nothing} search={search} />
        </State>
        <State label="多选">
          <TopBar
            variant="select"
            title="已选 3 项"
            onClose={nothing}
            action={{ label: "全选", onPress: nothing }}
          />
        </State>
        <State label="聊天">
          <TopBar
            heading={
              <TopBarHeading
                leading={<Avatar name="林" />}
                title="小林"
                description="人工客服，在线"
              />
            }
            onBack={nothing}
            actions={[more]}
          />
        </State>
        <State label="封面图上">
          <View className="bg-soft-border-default">
            <TopBar
              variant="cover"
              onBack={nothing}
              actions={[
                { icon: Share2Icon, label: "分享", onPress: nothing },
                { icon: BookmarkIcon, label: "收藏", onPress: nothing },
              ]}
            />
          </View>
        </State>
        <State label="画面上">
          <View className="bg-soft-bg-disabled">
            <TopBar variant="media" title="标题" onBack={nothing} actions={[more]} />
          </View>
        </State>
      </Section>
      <Overlay visible={page !== null} onDismiss={close}>
        {() => page && <Page key={page} name={page} onClose={close} />}
      </Overlay>
    </>
  );
}
