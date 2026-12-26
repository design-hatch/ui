import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Text } from "@/components/ui/text";
import { attempt, type Outcome } from "./attempt";

/** 不能恢复的操作，最后确认一次。没成功时不关，原因写在对话框里：轻提示会被它盖住 */
export function ConfirmDialog({
  visible,
  title,
  message,
  action,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  message: string;
  /** 主要按钮上写的动作，例如“注销” */
  action: string;
  onCancel: () => void;
  /** 成功以后由外面把它关掉，或者离开这一页 */
  onConfirm: () => Outcome;
}) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  return (
    <Dialog
      visible={visible}
      danger
      title={title}
      message={message}
      primary={{
        label: action,
        loading: busy,
        onPress: async () => {
          setBusy(true);
          setFailure(undefined);
          setFailure(await attempt(onConfirm, "没有成功，请检查网络后重试"));
          setBusy(false);
        },
      }}
      secondary={{
        label: "取消",
        onPress: () => {
          setFailure(undefined);
          onCancel();
        },
      }}
    >
      {failure !== undefined && (
        <Text
          accessibilityLiveRegion="polite"
          className="text-center text-ui-md text-ui-error-text"
        >
          {failure}
        </Text>
      )}
    </Dialog>
  );
}
