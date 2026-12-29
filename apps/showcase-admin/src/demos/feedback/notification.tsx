import { Button } from "@/components/ui/button";
import { notify } from "@/components/ui/notification";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

export function NotificationDemo() {
  return (
    <>
      <Row label="点开看">
        <Button
          variant="outline"
          onClick={() =>
            notify.info({
              title: "有新版本可用",
              description: "刷新页面后使用新版本。",
              action: { label: "刷新", onClick: () => toast.text("已刷新") },
            })
          }
        >
          信息
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            notify.success({
              title: "导出完成",
              description: "共 1,284 行，文件保留 7 天。",
              action: { label: "下载", onClick: () => toast.success("已开始下载") },
            })
          }
        >
          成功
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            notify.warning({
              title: "存储空间快满了",
              description: "已用 92%，清理后再上传。",
              action: { label: "去清理", onClick: () => {} },
            })
          }
        >
          警告
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            notify.error({
              title: "导入失败",
              description: "第 36 行的日期格式不正确。",
              action: { label: "查看详情", onClick: () => {} },
            })
          }
        >
          错误
        </Button>
      </Row>
      <Row label="没有按钮">
        <Button
          variant="outline"
          onClick={() =>
            notify.info({
              title: "张三在“季度经营报表”中提到你",
              description: "这里的数字和上个月对不上，看一下",
            })
          }
        >
          5 秒后收起
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            notify.success({ title: "导入完成", description: "新增 1,284 行。" });
            toast.success("已保存，和通知同时出现时各在各的位置，互相不挡住");
          }}
        >
          和轻提示一起
        </Button>
      </Row>
    </>
  );
}
