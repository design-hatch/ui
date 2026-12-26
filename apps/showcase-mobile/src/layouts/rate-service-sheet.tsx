import { useState } from "react";
import { Keyboard, View } from "react-native";
import { Banner } from "@/components/ui/banner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Collapse } from "@/components/ui/collapse";
import { Rating } from "@/components/ui/rating";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/text-area";
import { type SubmitResult, useSubmit } from "./use-submit";

export type ServiceRating = {
  /** 1 到 5，0 是还没打分 */
  score: number;
  /** 选中的几个说法 */
  tags: readonly string[];
  note: string;
};

/** 一颗星到五颗星 */
const SCORES = ["非常不满意", "不满意", "一般", "满意", "非常满意"];

/** 设计稿“客服_结束后评价”里的弹层：先打分，再出现下面的选项。不评价也可以直接关闭 */
export function RateServiceSheet({
  visible,
  tags,
  initialRating = { score: 0, tags: [], note: "" },
  onClose,
  onSubmit,
}: {
  visible: boolean;
  /** 可以选的说法，例如“回复很快” */
  tags: readonly string[];
  /** 打开时已经选了什么 */
  initialRating?: ServiceRating;
  onClose: () => void;
  /** 提交成功由外面收起弹层，再说明结果：弹层开着时会盖住轻提示。没成功就返回原因 */
  onSubmit: (rating: ServiceRating) => SubmitResult;
}) {
  // 关掉再打开，选好的还在
  const [rating, setRating] = useState(initialRating);
  const { score, note } = rating;
  const change = (patch: Partial<ServiceRating>) => setRating({ ...rating, ...patch });
  const toggle = (tag: string) =>
    change({
      tags: rating.tags.includes(tag)
        ? rating.tags.filter((each) => each !== tag)
        : [...rating.tags, tag],
    });

  const { status, failure, submit } = useSubmit({ onSubmit: () => onSubmit(rating) });
  const loading = status === "loading";

  return (
    <BottomSheet
      visible={visible}
      onClose={() => !loading && onClose()}
      title="这次服务怎么样？"
      padded={false}
    >
      <View pointerEvents={loading ? "none" : "auto"} className="px-4 pb-4 pt-2">
        <View className="items-center gap-1">
          {/* 评分自己靠左，要居中得在外面包一层 */}
          <View className="items-center">
            <Rating
              label="给这次服务打分"
              value={score}
              onValueChange={(next) => change({ score: next })}
            />
          </View>
          <Text className="text-ui-md text-ui-text-secondary">
            {SCORES[score - 1] ?? "点星星打分"}
          </Text>
        </View>
        <Collapse visible={score > 0}>
          <View className="gap-5 pt-5">
            <View className="flex-row flex-wrap justify-center gap-2">
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  sunken
                  label={tag}
                  selected={rating.tags.includes(tag)}
                  onPress={() => toggle(tag)}
                />
              ))}
            </View>
            <TextArea
              sunken
              label="想说的话"
              requirement="选填"
              placeholder="还有什么想告诉我们的"
              maxLength={200}
              value={note}
              onChangeText={(next) => change({ note: next })}
            />
            {failure && <Banner tone="error" title={failure.title} message={failure.message} />}
            <Button
              size="xl"
              label={loading ? "正在提交" : status === "failed" ? "没成功，点这里重试" : "提交评价"}
              status={status === "failed" ? "failed" : loading ? "loading" : "idle"}
              onPress={() => {
                Keyboard.dismiss();
                void submit();
              }}
            />
          </View>
        </Collapse>
      </View>
    </BottomSheet>
  );
}
