import { View } from "react-native";
import { PageState } from "@ui/mobile-soft/page-state";
import { formatDay } from "@ui/base-native/date";
import { StateArea } from "@ui/mobile-soft/state-area";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { Button } from "@ui/mobile-soft/button";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import type { Activity } from "./activity-detail";

/** 设计稿“状态_提交成功”：不放返回按钮，免得回到已经提交的表单 */
export function SignedUpPage({
  activity,
  date,
  today,
  onDone,
  onViewActivity,
}: {
  activity: Pick<Activity, "time" | "place">;
  date: Date;
  /** 今天是哪天，不是今年的日期要写年份。不传就用手机上的 */
  today?: Date;
  onDone: () => void;
  onViewActivity: () => void;
}) {
  const [day = ""] = formatDay(date, today).split(" ");
  return (
    <View className="flex-1 bg-soft-bg-page">
      {/* 空的顶部栏占住位置，内容和其他整页状态停在一样的高度 */}
      <TopBar />
      <StateArea>
        <PageState
          tone="success"
          icon={<StatusIcon tone="success" size={56} />}
          title="报名成功"
          message={`${day} ${activity.time}，${activity.place}见。`}
          actions={
            <>
              <Button label="完成" onPress={onDone} />
              <Button variant="ghost" label="查看活动" onPress={onViewActivity} />
            </>
          }
        />
      </StateArea>
    </View>
  );
}

/** 设计稿“状态_提交失败”：过一会儿才知道没成功时用。当场就知道的，直接在按钮上提示重试 */
export function SignUpFailedPage({
  onBack,
  onRetry,
  onEdit,
}: {
  onBack: () => void;
  onRetry: () => void;
  onEdit: () => void;
}) {
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar title="报名" leading={<TopBarBack onPress={onBack} />} />
      <StateArea>
        <PageState
          tone="error"
          icon={<StatusIcon tone="error" size={56} />}
          title="报名没有提交成功"
          message="网络中断了，填好的内容都还在。"
          actions={
            <>
              <Button label="重新提交" onPress={onRetry} />
              <Button variant="ghost" label="返回修改" onPress={onEdit} />
            </>
          }
        />
      </StateArea>
    </View>
  );
}
