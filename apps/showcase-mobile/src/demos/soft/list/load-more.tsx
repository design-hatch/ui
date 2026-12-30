import { useState } from "react";
import { View } from "react-native";
import { LoadMore, type LoadMoreStatus } from "@ui/mobile-soft/load-more";
import { Section } from "../../../section";

export function LoadMoreDemo() {
  const [status, setStatus] = useState<LoadMoreStatus>("error");
  return (
    <Section title="上拉加载">
      <View>
        <LoadMore status="idle" />
        <LoadMore status="loading" />
        <LoadMore status="end" />
        <LoadMore
          status={status}
          onRetry={() => {
            setStatus("loading");
            setTimeout(() => setStatus("error"), 1200);
          }}
        />
      </View>
    </Section>
  );
}
