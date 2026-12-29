import { useState } from "react";
import { ACTIVITIES } from "../../samples/activities";
import { ACTIVITY, TODAY } from "../../samples/data";
import { soon } from "../../soon";
import { LoadFailedPage } from "../load-failed";
import type { Screens } from "../names";
import { NearbyPage } from "../nearby";
import {
  ActivityDeletedPage,
  AlbumExportPage,
  AlbumForbiddenPage,
  EmptySavedPage,
} from "../no-content";
import { SignedUpPage, SignUpFailedPage } from "../submitted";
import { Detail } from "./detail";

export const STATUS: Screens<"状态"> = {
  状态_空状态: ({ onBack }) => <EmptySavedPage onBack={onBack} onBrowse={soon} />,
  状态_断网: ({ onBack }) => <Nearby onBack={onBack} cached={false} />,
  "状态_断网 · 有内容": ({ onBack }) => <Nearby onBack={onBack} cached />,
  状态_加载失败: ({ onBack }) => <Failed onBack={onBack} />,
  状态_没有权限: ({ onBack }) => (
    <AlbumForbiddenPage onBack={onBack} onApply={() => pretend(true)} />
  ),
  状态_内容已删除: ({ onBack }) => <ActivityDeletedPage onBack={onBack} onBrowse={soon} />,
  状态_提交成功: ({ onBack }) => (
    <SignedUpPage
      activity={ACTIVITY}
      date={ACTIVITY.day}
      today={TODAY}
      onDone={onBack}
      onViewActivity={soon}
    />
  ),
  状态_提交失败: ({ onBack }) => (
    <SignUpFailedPage onBack={onBack} onRetry={soon} onEdit={onBack} />
  ),
  状态_处理中: ({ onBack }) => (
    <AlbumExportPage onBack={onBack} onRefresh={(minutes) => Math.max(1, minutes - 1)} />
  ),
};

/** 假装等了一会儿 */
const pretend = (result: boolean) =>
  new Promise<boolean>((done) => setTimeout(() => done(result), 1200));

/** 第一次重试还是不行，第二次才成功，两种结果都看得到 */
function useSecondTry() {
  const [tried, setTried] = useState(false);
  return async () => {
    const result = await pretend(tried);
    setTried(true);
    return result;
  };
}

function Nearby({ onBack, cached }: { onBack: () => void; cached: boolean }) {
  return (
    <NearbyPage
      activities={ACTIVITIES}
      cached={cached}
      onBack={onBack}
      onRetry={useSecondTry()}
      onOpen={soon}
    />
  );
}

function Failed({ onBack }: { onBack: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const retry = useSecondTry();
  if (loaded) return <Detail onBack={onBack} />;
  return (
    <LoadFailedPage
      title="活动详情"
      onBack={onBack}
      onRetry={async () => {
        const result = await retry();
        if (result) setLoaded(true);
        return result;
      }}
    />
  );
}
