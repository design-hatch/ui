import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** 正在浏览器里登录。做完了由外面换到主窗口，这里只等 */
export function WaitingBrowser({
  onReopen,
  onCancel,
}: {
  /** 浏览器没弹出来，或者不小心关掉了 */
  onReopen: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-10 py-8">
      <Spinner size={40} />
      <div role="status" className="flex flex-col gap-1 text-center">
        <h1 className="text-ui-xl leading-ui-tight font-bold">在浏览器里继续登录</h1>
        <p className="text-ui-sm text-ui-text-secondary">完成后会自动回到这里。</p>
      </div>
      <div className="flex w-full flex-col gap-3">
        <Button variant="secondary" size="lg" onClick={onReopen}>
          重新打开浏览器
        </Button>
        <Button variant="ghost" size="lg" onClick={onCancel}>
          取消
        </Button>
      </div>
    </div>
  );
}
