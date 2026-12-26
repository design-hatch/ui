import { soon } from "../../soon";
import type { Screens } from "../names";
import { ACTIVITY } from "../sample-data";
import { SignedUpPage, SignUpFailedPage } from "../submitted";

export const STATUS: Screens<"状态"> = {
  状态_提交成功: ({ onBack }) => (
    <SignedUpPage date={ACTIVITY.day} onDone={onBack} onViewActivity={soon} />
  ),
  状态_提交失败: ({ onBack }) => (
    <SignUpFailedPage onBack={onBack} onRetry={soon} onEdit={onBack} />
  ),
};
