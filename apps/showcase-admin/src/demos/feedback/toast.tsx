import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

export function ToastDemo() {
  const exportFile = () => {
    const task = toast.loading("正在导出");
    setTimeout(() => task.success("已导出"), 2000);
  };
  return (
    <Row label="点开看">
      <Button variant="outline" onClick={() => toast.text("链接已复制")}>
        纯文字
      </Button>
      <Button variant="outline" onClick={() => toast.success("已保存")}>
        成功
      </Button>
      <Button variant="outline" onClick={() => toast.error("保存失败，请重试")}>
        失败
      </Button>
      <Button variant="outline" onClick={exportFile}>
        进行中，2 秒后成功
      </Button>
    </Row>
  );
}
