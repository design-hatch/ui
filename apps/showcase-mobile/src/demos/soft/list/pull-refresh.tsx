import { useState } from "react";
import { View } from "react-native";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { PullRefresh } from "@ui/mobile-soft/pull-refresh";
import { Switch } from "@ui/mobile-soft/switch";
import { ScrollFrame } from "../../../scroll-frame";
import { Section } from "../../../section";

/** 打开时先刷新一次 */
export function PullRefreshDemo() {
  const [times, setTimes] = useState(0);
  const [fails, setFails] = useState(false);

  const refresh = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    if (fails) throw new Error("示例里故意失败");
    setTimes(times + 1);
  };
  return (
    <Section title="下拉刷新">
      <ScrollFrame height={320}>
        <PullRefresh nestedScrollEnabled onRefresh={refresh} defaultRefreshing>
          <View className="gap-4 p-4">
            <ListGroup>
              <ListItem title="刷新了几次" value={String(times)} />
              <ListItem
                title="让它失败"
                trailing={<Switch label="让它失败" value={fails} onValueChange={setFails} />}
              />
            </ListGroup>
            <ListGroup>
              {["标题一", "标题二", "标题三", "标题四"].map((title) => (
                <ListItem key={title} title={title} onPress={() => {}} />
              ))}
            </ListGroup>
          </View>
        </PullRefresh>
      </ScrollFrame>
    </Section>
  );
}
