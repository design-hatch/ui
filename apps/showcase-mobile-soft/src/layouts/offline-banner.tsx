import { useRef } from "react";
import { Banner } from "@ui/mobile-soft/banner";
import { toast } from "@ui/mobile-soft/toast";
import { TextButton } from "@ui/mobile-soft/text-button";

/** 设计稿“状态_断网 · 有内容”：断网前加载过的内容照样能看，只在最上面放一条横幅 */
export function OfflineBanner({
  visible,
  onRetry,
  className,
}: {
  visible: boolean;
  /** 重新加载，返回 false 是还没连上 */
  onRetry: () => Promise<boolean>;
  className?: string;
}) {
  const busy = useRef(false);
  // 横幅上没有地方写进度，用轻提示说明
  const refresh = async () => {
    if (busy.current) return;
    busy.current = true;
    const task = toast.loading("正在重新加载…");
    if (await onRetry()) task.success("已经是最新的内容");
    else task.error("还没有连上网络");
    busy.current = false;
  };
  return (
    <Banner
      tone="warning"
      title="网络连接已断开"
      message="显示的是上次加载的内容。"
      actions={<TextButton tone="warning" weight="semibold" label="重试" onPress={refresh} />}
      visible={visible}
      className={className}
    />
  );
}
