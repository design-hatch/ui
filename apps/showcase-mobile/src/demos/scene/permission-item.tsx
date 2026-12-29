import { useState } from "react";
import { CameraIcon, MapPinIcon } from "@/components/ui/icons";
import { ListGroup } from "@/components/ui/list";
import { PermissionItem } from "@/components/ui/permission-item";
import { toast } from "@/components/ui/toast";
import { BellIcon } from "../../sample-icons";
import { Section } from "../../section";

export function PermissionItemDemo() {
  const [granted, setGranted] = useState(false);
  const location = { icon: MapPinIcon, title: "位置", description: "显示附近的内容" };
  return (
    <Section title="权限项">
      <ListGroup divider="inset-icon">
        {granted ? (
          <PermissionItem key="location" {...location} state="granted" />
        ) : (
          <PermissionItem key="location" {...location} onRequest={() => setGranted(true)} />
        )}
        <PermissionItem
          icon={CameraIcon}
          title="相机"
          description="拍照上传、扫描二维码"
          state="granted"
        />
        <PermissionItem
          icon={BellIcon}
          title="通知"
          description="进度更新和重要提醒"
          state="denied"
          onOpenSettings={() => toast.text("这里打开系统设置")}
        />
      </ListGroup>
    </Section>
  );
}
