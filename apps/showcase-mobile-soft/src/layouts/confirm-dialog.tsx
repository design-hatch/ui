import { useState } from "react";
import { Button } from "@ui/mobile-soft/button";
import { Dialog } from "@ui/mobile-soft/dialog";
import { attempt, type Outcome } from "./attempt";

/** 不能恢复的操作，最后确认一次。没成功时不关，原因写在对话框里 */
export function ConfirmDialog({
  visible,
  title,
  message,
  action,
  cancel = "取消",
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  message: string;
  /** 主要按钮上写的动作，例如“注销” */
  action: string;
  /** 次要按钮上的字。主要按钮本身是“取消……”时换一个说法，例如“先不取消” */
  cancel?: string;
  onCancel: () => void;
  /** 成功以后由外面把它关掉，或者离开这一页 */
  onConfirm: () => Outcome;
}) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const dismiss = () => {
    setFailure(undefined);
    onCancel();
  };
  return (
    <Dialog
      visible={visible}
      title={title}
      message={message}
      onRequestClose={busy ? undefined : dismiss}
      actions={
        <>
          <Button variant="secondary" label={cancel} onPress={dismiss} disabled={busy} />
          <Button
            variant="danger-solid"
            label={action}
            onPress={async () => {
              setBusy(true);
              setFailure(undefined);
              setFailure(await attempt(onConfirm, "没有成功，请检查网络后重试"));
              setBusy(false);
            }}
            status={busy ? "loading" : "idle"}
          />
        </>
      }
      error={failure}
    />
  );
}
