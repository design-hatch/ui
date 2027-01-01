import { Laptop, Monitor, Smartphone } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { ConfirmDialog } from "@ui/admin/confirm-dialog";
import { ListGroup, ListRow } from "@ui/admin/list-item";
import { Tag } from "@ui/admin/tag";
import { toast } from "@ui/admin/toast";
import { attempt, type Request } from "./attempt";
import { dayText } from "./day-text.ts";

export type Device = {
  id: string;
  name: string;
  type: "laptop" | "phone" | "desktop";
  place: string;
  /** 上次用的时间，写成 2026-12-23 08:12。正在用的这一台不写 */
  used?: string;
};

const ICONS = { laptop: Laptop, phone: Smartphone, desktop: Monitor } as const;

/** 登录着的设备：别的设备能退出，正在用的这一台不能 */
export function SignedDevices({
  devices,
  now,
  onSignOut,
}: {
  devices: readonly Device[];
  now: string;
  /** 成功以后由外面从 devices 里去掉 */
  onSignOut: Request<[id: string]>;
}) {
  const [leaving, setLeaving] = useState<Device>();
  const [asking, setAsking] = useState(false);
  const list = useRef<HTMLUListElement>(null);

  const signOut = async () => {
    if (!leaving) return;
    const reason = await attempt(() => onSignOut(leaving.id));
    if (reason) {
      toast.error(`没有退出：${reason}`);
      return false;
    }
    toast.success(`“${leaving.name}”已退出登录`);
  };
  return (
    <Card title="登录的设备">
      <ListGroup ref={list} tabIndex={-1} label="登录的设备" className="gap-4 outline-none">
        {devices.map((device) => {
          const Icon = ICONS[device.type];
          return (
            <ListRow
              key={device.id}
              leading={
                <span className="flex size-10 shrink-0 items-center justify-center rounded-ui-md bg-ui-bg-sunken text-ui-text-secondary">
                  <Icon size={20} />
                </span>
              }
              trailing={
                device.used ? (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`退出${device.name}`}
                    onClick={() => {
                      setLeaving(device);
                      setAsking(true);
                    }}
                  >
                    退出
                  </Button>
                ) : (
                  <Tag size="sm" tone="success">
                    当前设备
                  </Tag>
                )
              }
              className="items-center p-0"
              classNames={{ content: "gap-0" }}
            >
              <p className="truncate font-ui-medium">{device.name}</p>
              <p className="truncate text-ui-sm text-ui-text-secondary">
                {device.place} · {device.used ? dayText(device.used, now) : "现在"}
              </p>
            </ListRow>
          );
        })}
      </ListGroup>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={`退出“${leaving?.name}”？`}
        description="这台设备要重新登录才能接着用，上面没保存的内容会丢失。"
        confirmLabel="退出"
        onConfirm={signOut}
        focusAfterConfirm={list}
      />
    </Card>
  );
}
