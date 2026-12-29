import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

const upload = () => {
  const task = toast.loading("正在上传");
  setTimeout(() => task.success("上传完成"), 2000);
};

const uploadAndFail = () => {
  const task = toast.loading("正在上传", {
    action: { label: "取消", onClick: () => clearTimeout(timer) },
  });
  const timer = setTimeout(
    () => task.error("没有上传成功", { action: { label: "重试", onClick: uploadAndFail } }),
    2000,
  );
};

/** 点了才出现：桌面在顶部，手机在底部。鼠标停在上面、键盘停到里面时不会消失 */
export function ToastDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="只说结果">
        <Button variant="elevated" onClick={() => toast.text("链接已复制")}>
          普通
        </Button>
        <Button variant="elevated" onClick={() => toast.success("已提交，我们会尽快联系你")}>
          成功
        </Button>
        <Button variant="elevated" onClick={() => toast.error("没有发送成功")}>
          出错
        </Button>
        <Button variant="elevated" onClick={upload}>
          处理中，2 秒后完成
        </Button>
      </Row>
      <Row label="带一个操作">
        <Button
          variant="elevated"
          onClick={() =>
            toast.text("链接已复制", { action: { label: "打开", href: "/component/toast" } })
          }
        >
          普通
        </Button>
        <Button
          variant="elevated"
          onClick={() =>
            toast.success("已提交，我们会尽快联系你", {
              action: { label: "查看", href: "/component/dialog" },
            })
          }
        >
          成功
        </Button>
        <Button
          variant="elevated"
          onClick={() =>
            toast.error("没有发送成功", {
              action: { label: "重试", onClick: () => toast.success("已发送") },
            })
          }
        >
          出错
        </Button>
        <Button variant="elevated" onClick={uploadAndFail}>
          处理中，2 秒后失败
        </Button>
      </Row>
      <Row label="字很多">
        <Button
          variant="elevated"
          onClick={() =>
            toast.success("已经把 12 个文件移到“2026 年第四季度复盘”，里面的人都能看到", {
              action: { label: "查看", href: "/component/toast" },
            })
          }
        >
          换行
        </Button>
      </Row>
    </div>
  );
}
