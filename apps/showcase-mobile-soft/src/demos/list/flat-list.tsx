import { useState } from "react";
import { FlatList } from "@ui/mobile-soft/flat-list";
import type { LoadMoreStatus } from "@ui/mobile-soft/load-more";
import { PageState } from "@ui/mobile-soft/page-state";
import { InboxIcon } from "@ui/mobile-soft/icons";
import { MediaItem } from "../../components/media-item";
import { Initial } from "../../list-leading";
import { ScrollFrame } from "../../scroll-frame";
import { Section } from "../../section";
import { UnreadRow } from "../../unread-row";

const PAGE = 15;
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

export function FlatListDemo() {
  return (
    <>
      <Filled />
      <Section title="没有内容">
        <ScrollFrame height={280}>
          <FlatList
            nestedScrollEnabled
            data={[]}
            renderItem={() => null}
            onRefresh={() => wait(1200)}
            ListEmptyComponent={
              <PageState icon={InboxIcon} title="还没有内容" message="有了新内容会显示在这里。" />
            }
          />
        </ScrollFrame>
      </Section>
    </>
  );
}

/** 能下拉刷新，也能一直往下加载。第二页故意失败一次 */
function Filled() {
  const [count, setCount] = useState(PAGE);
  const [status, setStatus] = useState<LoadMoreStatus>("idle");
  const [failed, setFailed] = useState(false);

  const load = async () => {
    setStatus("loading");
    await wait(1200);
    if (count === PAGE * 2 && !failed) {
      setFailed(true);
      setStatus("error");
      return;
    }
    setCount(count + PAGE);
    setStatus(count + PAGE >= PAGE * 4 ? "end" : "idle");
  };
  const refresh = async () => {
    await wait(1200);
    setCount(PAGE);
    setStatus("idle");
    setFailed(false);
  };

  const items = Array.from({ length: count }, (_, index) => index + 1);
  return (
    <Section title="通栏列表">
      <ScrollFrame height={420}>
        <FlatList
          nestedScrollEnabled
          sections={[
            { title: "今天", data: items.slice(0, 3) },
            { title: "更早", data: items.slice(3) },
          ]}
          keyExtractor={String}
          divider={68}
          renderItem={({ item }) =>
            item === 1 ? (
              <UnreadRow
                leading={<Initial text="名" />}
                title={`标题文字 ${item}`}
                description="补充说明文字"
                unread
                onPress={() => {}}
              />
            ) : (
              <MediaItem
                leading={<Initial text="名" disabled={item === 3} />}
                title={`标题文字 ${item}`}
                description="补充说明文字"
                disabled={item === 3}
                onPress={() => {}}
              />
            )
          }
          onRefresh={refresh}
          loadMore={status}
          onLoadMore={load}
        />
      </ScrollFrame>
    </Section>
  );
}
