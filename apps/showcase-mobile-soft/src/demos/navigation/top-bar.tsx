import { type ReactNode, useState } from "react";
import { ScrollView, View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Button } from "@ui/mobile-soft/button";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { CloseIcon, EllipsisIcon, SearchIcon } from "@ui/mobile-soft/icons";
import { Overlay } from "@ui/mobile-soft/overlay";
import { SearchField } from "@ui/mobile-soft/search-field";
import { Tabs } from "@ui/mobile-soft/tabs";
import { Text } from "@ui/mobile-soft/text";
import { LargeTitle, TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { BarHeading } from "../../components/bar-heading";
import { InPage } from "../../pane";
import { BellIcon, BookmarkIcon, Share2Icon } from "../../sample-icons";
import { Section } from "../../section";

const nothing = () => {};
const back = <TopBarBack onPress={nothing} />;
const more = <IconButton icon={EllipsisIcon} label="更多" onPress={nothing} />;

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
  const scrolled = name === "cover" ? !cover : offset > (name === "large" ? 32 : 0);
  const onPicture = name === "cover" && cover;
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        title={
          name === "cover"
            ? cover
              ? undefined
              : "图滚走以后"
            : name === "large"
              ? "大标题"
              : "标题"
        }
        size={name === "tabs" ? "lg" : "md"}
        // 大标题还看得见时，栏里的标题先不显示，滚过了淡入
        titleOnScroll={name === "large"}
        // 盖在图上时没有底色，里面的按钮自己垫上底
        surface={onPicture ? "image" : undefined}
        leading={name !== "tabs" ? <TopBarBack onPress={onClose} /> : undefined}
        trailing={more}
        scrolled={scrolled}
        className={name === "cover" ? "absolute inset-x-0 top-0" : undefined}
        footer={
          name === "tabs" && (
            <Tabs
              items={[
                { value: "1", label: "推荐" },
                { value: "2", label: "附近" },
                { value: "3", label: "关注" },
              ]}
              value={tab}
              onValueChange={setTab}
            />
          )
        }
      />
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
        <State label="左边返回，中间文字，右边一个按钮">
          <TopBar title="标题" leading={back} trailing={more} />
        </State>
        <State label="已滚动">
          <TopBar scrolled title="标题" leading={back} trailing={more} />
        </State>
        <State label="右边不放，标题很长">
          <TopBar title="标题很长，一行放不下的时候，末尾用省略号代替" leading={back} />
        </State>
        <State label="左边换成关闭，右边的按钮禁用">
          <TopBar
            title="标题"
            leading={<IconButton icon={CloseIcon} label="关闭" onPress={nothing} />}
            trailing={<IconButton icon={EllipsisIcon} label="更多" onPress={nothing} disabled />}
          />
        </State>
        <State label="左边不放，标题用大字，右边两个按钮">
          <TopBar
            size="lg"
            title="标题"
            trailing={
              <>
                <IconButton icon={SearchIcon} label="搜索" onPress={nothing} />
                <IconButton icon={BellIcon} label="通知，有新消息" onPress={nothing} dot />
              </>
            }
          />
        </State>
        <State label="标题滚过以后才显示，页面里放大标题">
          <TopBar titleOnScroll title="标题" leading={back} trailing={more} />
          <LargeTitle>标题</LargeTitle>
        </State>
        <State label="大标题滚走以后，标题淡入">
          <TopBar titleOnScroll scrolled title="标题" leading={back} trailing={more} />
        </State>
        <State label="中间放搜索框">
          <TopBar leading={back} title={<SearchField cancelable={false} {...search} />} />
        </State>
        <State label="中间放搜索框，放在白色页面上，已滚动">
          <TopBar
            surface="surface"
            scrolled
            leading={back}
            title={<SearchField cancelable={false} {...search} />}
          />
        </State>
        <State label="右边放文字按钮">
          <TopBar
            title="已选 3 项"
            leading={<IconButton icon={CloseIcon} label="退出多选" onPress={nothing} />}
            trailing={<Button variant="ghost" label="全选" onPress={nothing} />}
          />
        </State>
        <State label="中间放应用自己拼的：头像、名字和一行说明">
          <TopBar
            classNames={{ box: "gap-0" }}
            title={
              <BarHeading
                leading={<Avatar name="林" />}
                title="小林"
                description="人工客服，在线"
              />
            }
            leading={back}
            trailing={more}
          />
        </State>
        <State label="标题居中">
          <TopBar align="center" title="标题" leading={back} />
        </State>
        <State label="盖在图片上">
          <View className="bg-soft-border-default">
            <TopBar
              surface="image"
              leading={back}
              trailing={
                <>
                  <IconButton icon={Share2Icon} label="分享" onPress={nothing} />
                  <IconButton icon={BookmarkIcon} label="收藏" onPress={nothing} />
                </>
              }
            />
          </View>
        </State>
        <State label="盖在全屏的画面上">
          <View className="bg-soft-bg-disabled">
            <TopBar surface="media" align="center" title="标题" leading={back} trailing={more} />
          </View>
        </State>
      </Section>
      <Overlay visible={page !== null} onDismiss={close}>
        {() => page && <Page key={page} name={page} onClose={close} />}
      </Overlay>
    </>
  );
}
