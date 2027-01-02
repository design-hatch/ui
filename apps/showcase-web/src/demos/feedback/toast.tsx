import { Button, type ButtonProps } from "@ui/web/button";
import { toast } from "@ui/web/toast";
import { Row } from "../../row";

const Action = (props: ButtonProps) => <Button {...props} variant="ghost" size="md" />;

const upload = () => {
  const task = toast.loading("正在上传");
  setTimeout(() => task.success("上传完成"), 2000);
};

const uploadAndFail = () => {
  const task = toast.loading("正在上传", {
    action: <Action onClick={() => clearTimeout(timer)}>取消</Action>,
  });
  const timer = setTimeout(
    () => task.error("没有上传成功", { action: <Action onClick={uploadAndFail}>重试</Action> }),
    2000,
  );
};

/** 点了才出现：桌面在顶部，手机在底部。鼠标停在上面、键盘停到里面时不会消失 */
export function ToastDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="只说结果">
        <Button variant="secondary" onClick={() => toast.text("链接已复制")}>
          普通
        </Button>
        <Button variant="secondary" onClick={() => toast.success("已提交，我们会尽快联系你")}>
          成功
        </Button>
        <Button variant="secondary" onClick={() => toast.error("没有发送成功")}>
          出错
        </Button>
        <Button variant="secondary" onClick={upload}>
          处理中，2 秒后完成
        </Button>
      </Row>
      <Row label="带一个操作">
        <Button
          variant="secondary"
          onClick={() =>
            toast.text("链接已复制", { action: <Action href={"/component/toast"}>打开</Action> })
          }
        >
          普通
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.success("已提交，我们会尽快联系你", {
              action: <Action href={"/component/dialog"}>查看</Action>,
            })
          }
        >
          成功
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.error("没有发送成功", {
              action: <Action onClick={() => toast.success("已发送")}>重试</Action>,
            })
          }
        >
          出错
        </Button>
        <Button variant="secondary" onClick={uploadAndFail}>
          处理中，2 秒后失败
        </Button>
      </Row>
      <Row label="字很多">
        <Button
          variant="secondary"
          onClick={() =>
            toast.success("已经把 12 个文件移到“2026 年第四季度复盘”，里面的人都能看到", {
              action: <Action href={"/component/toast"}>查看</Action>,
            })
          }
        >
          换行
        </Button>
      </Row>
    </div>
  );
}
