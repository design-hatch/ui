import { useEffect, useEffectEvent, useState } from "react";
import type { UploadState } from "@ui/mobile-soft/upload-file-item";

/** 没提交成功的原因 */
export type SubmitFailure = { title: string; message?: string };

/** 成功以后由外面离开；没成功就返回原因。抛出错误也算没成功，只是说不出原因 */
export type SubmitResult = Promise<SubmitFailure | undefined>;

/** waiting 是点过提交了，在等图片和文件传完 */
export type SubmitStatus = "idle" | "waiting" | "loading" | "failed";

/** 图片或文件，只看传到哪一步 */
export type Upload = { state?: UploadState };

/** 提交一次。图片和文件没传完就先等着，传完自动接着提交，不用守着 */
export function useSubmit({
  uploads = [],
  check = () => true,
  onSubmit,
}: {
  uploads?: readonly Upload[];
  /** 提交前检查，返回 false 就不提交。等着的时候可能又改过，传完以后会再查一遍 */
  check?: () => boolean;
  onSubmit: () => SubmitResult;
}) {
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [failure, setFailure] = useState<SubmitFailure>();
  const uploading = uploads.some(({ state }) => state === "waiting" || state === "uploading");

  const submit = async () => {
    setFailure(undefined);
    if (!check()) return setStatus("idle");
    if (uploading) return setStatus("waiting");
    setStatus("loading");
    try {
      const reason = await onSubmit();
      if (!reason) return;
      setFailure(reason);
    } catch {
      // 请求库多半用抛错表示失败。不接住，按钮会一直停在加载
    }
    setStatus("failed");
  };

  const resume = useEffectEvent(submit);
  useEffect(() => {
    if (status === "waiting" && !uploading) void resume();
  }, [status, uploading]);

  return { status, failure, submit };
}
