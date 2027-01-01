import { CircleAlert, CircleCheck, Inbox, Lock, Plus, SearchX, WifiOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { EmptyState } from "@ui/desktop/empty-state";
import { Row } from "../../row";

const emptyStateCard = "w-90 rounded-ui-xl bg-ui-bg-surface ground-ui-surface";

function EmptyStateRetry() {
  const [times, setTimes] = useState(0);
  return (
    <EmptyState
      icon={CircleAlert}
      title="没有加载出来"
      message="可能是网络不稳定，请稍后重试。"
      announce
      actions={
        <>
          <Button onClick={() => setTimes(times + 1)}>重试</Button>
          {times >= 2 && (
            <Button variant="ghost" onClick={() => setTimes(0)}>
              查看详情
            </Button>
          )}
        </>
      }
    />
  );
}

export function EmptyStateDemo() {
  return (
    <>
      <Row label="常用的几种">
        <div className={emptyStateCard}>
          <EmptyState
            icon={Inbox}
            title="还没有内容"
            message="新建一个文档，或把文件拖到这里。"
            actions={<Button icon={Plus}>新建文档</Button>}
          />
        </div>
        <div className={emptyStateCard}>
          <EmptyState
            icon={SearchX}
            title="没有找到匹配的内容"
            message="换个关键词，或清空筛选条件。"
            actions={<Button variant="secondary">清空筛选</Button>}
          />
        </div>
        <div className={emptyStateCard}>
          <EmptyState
            icon={WifiOff}
            title="没有连接到网络"
            message="已下载的内容仍然可以查看。"
            actions={<Button variant="secondary">重新连接</Button>}
          />
        </div>
        <div className={emptyStateCard}>
          <EmptyState
            icon={Lock}
            title="没有查看权限"
            message="请联系所有者开通。"
            actions={<Button>申请权限</Button>}
          />
        </div>
        <div className={emptyStateCard}>
          <EmptyState icon={CircleCheck} title="全部处理完了" message="有新内容时会显示在这里。" />
        </div>
      </Row>
      <Row label="重试两次后多一个按钮">
        <div className={emptyStateCard}>
          <EmptyStateRetry />
        </div>
      </Row>
      <Row label="图标的颜色">
        <div className={emptyStateCard}>
          <EmptyState icon={Lock} tone="neutral" title="灰色" message="不用着急处理的" />
        </div>
        <div className={emptyStateCard}>
          <EmptyState icon={CircleCheck} tone="success" title="绿色" message="做完了的" />
        </div>
        <div className={emptyStateCard}>
          <EmptyState icon={CircleAlert} tone="error" title="红色" message="出错了的" />
        </div>
      </Row>
      <Row label="小的，放在表格里">
        <div className={emptyStateCard}>
          <EmptyState
            icon={Inbox}
            size="sm"
            title="还没有内容"
            message="新建或拖入文件后会显示在这里"
          />
        </div>
      </Row>
    </>
  );
}
