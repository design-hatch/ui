import { Button } from "@ui/admin/button";
import { notify } from "@ui/admin/notification";
import { toast } from "@ui/admin/toast";
import { Row } from "../../row";

/** 去做的事，旁边放“忽略”，点哪个都先关掉通知 */
const withDismiss = (label: string, onClick?: () => void) => (close: () => void) => (
  <>
    <Button
      variant="secondary"
      size="sm"
      onClick={() => {
        close();
        onClick?.();
      }}
    >
      {label}
    </Button>
    <Button variant="ghost" size="sm" onClick={close}>
      忽略
    </Button>
  </>
);

export function NotificationDemo() {
  return (
    <>
      <Row label="点开看">
        <Button
          variant="outline"
          onClick={() =>
            notify.info({
              title: "有新版本可用",
              message: "刷新页面后使用新版本。",
              actions: withDismiss("刷新", () => toast.text("已刷新")),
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
              message: "共 1,284 行，文件保留 7 天。",
              actions: withDismiss("下载", () => toast.success("已开始下载")),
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
              message: "已用 92%，清理后再上传。",
              actions: withDismiss("去清理"),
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
              message: "第 36 行的日期格式不正确。",
              actions: withDismiss("查看详情"),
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
              message: "这里的数字和上个月对不上，看一下",
            })
          }
        >
          5 秒后收起
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            notify.success({ title: "导入完成", message: "新增 1,284 行。" });
            toast.success("已保存，和通知同时出现时各在各的位置，互相不挡住");
          }}
        >
          和轻提示一起
        </Button>
      </Row>
    </>
  );
}
