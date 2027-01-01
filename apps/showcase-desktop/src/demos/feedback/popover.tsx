import { Bell, Link2, Settings } from "lucide-react";
import { useState } from "react";
import { Badge } from "@ui/desktop/badge";
import { ActionRow } from "@ui/desktop/action-row";
import { Button } from "@ui/desktop/button";
import { IconButton } from "@ui/desktop/icon-button";
import { Popover, PopoverClose, PopoverTitle } from "@ui/desktop/popover";
import { Switch } from "@ui/desktop/switch";
import { Row } from "../../row";

const POPOVER_FILTERS = ["进行中", "待审核", "已完成"];

function PopoverFilter() {
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<readonly string[]>(["进行中"]);
  const [draft, setDraft] = useState(applied);
  return (
    <>
      <Popover
        title="筛选"
        trigger={<Button variant="secondary">筛选</Button>}
        trailing={
          <Button variant="ghost" size="sm" onClick={() => setDraft([])}>
            清空
          </Button>
        }
        footer={
          <ActionRow
            cancel={<PopoverClose render={<Button variant="secondary">取消</Button>} />}
            primary={
              <Button
                onClick={() => {
                  setApplied(draft);
                  setOpen(false);
                }}
              >
                应用
              </Button>
            }
          />
        }
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(applied);
          setOpen(next);
        }}
      >
        {POPOVER_FILTERS.map((name) => (
          <div key={name} className="flex items-center justify-between text-ui-text-primary">
            {name}
            <Switch
              aria-label={name}
              checked={draft.includes(name)}
              onCheckedChange={(on) =>
                setDraft(on ? [...draft, name] : draft.filter((one) => one !== name))
              }
            />
          </div>
        ))}
      </Popover>
      <span className="text-ui-sm text-ui-text-secondary">
        现在只看：{applied.join("、") || "全部"}
      </span>
    </>
  );
}

export function PopoverDemo() {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <Row label="说明">
        <Popover
          title="共享设置"
          trigger={<Button variant="secondary">共享</Button>}
          footer={
            <ActionRow
              primary={
                <Button variant="secondary" icon={Link2} onClick={() => setCopied(true)}>
                  {copied ? "已复制" : "复制链接"}
                </Button>
              }
            />
          }
        >
          有链接的人都可以查看，只有成员可以编辑。
        </Popover>
      </Row>
      <Row label="筛选">
        <PopoverFilter />
      </Row>
      <Row label="自己的内容">
        <Popover
          aria-label="没有标题的内容"
          trigger={<Button variant="secondary">没有标题</Button>}
        >
          <div className="flex h-24 items-center justify-center rounded-ui-md bg-ui-bg-sunken">
            放任意内容
          </div>
        </Popover>
        <Popover
          aria-label="通知"
          classNames={{ panel: "w-auto rounded-ui-xl", content: "gap-0 overflow-hidden p-0" }}
          side="right"
          align="end"
          sideOffset={8}
          trigger={<IconButton icon={Bell} label="通知" badge={<Badge />} />}
        >
          <div className="flex h-130 min-h-0 w-94 flex-col">
            <div className="flex h-12 shrink-0 items-center gap-1 border-b border-ui-border-default pr-3 pl-4">
              <PopoverTitle className="flex-1 text-ui-lg font-ui-semibold">通知</PopoverTitle>
              <Button variant="ghost" size="sm">
                全部标为已读
              </Button>
              <IconButton icon={Settings} label="通知设置" size="sm" />
            </div>
            <ul className="relative min-h-0 flex-1 overflow-y-auto p-2 text-ui-sm text-ui-text-primary">
              {Array.from({ length: 24 }, (_, index) => (
                <li key={index} className="flex min-h-10 items-center px-3">
                  第 {index + 1} 条通知
                </li>
              ))}
            </ul>
          </div>
        </Popover>
      </Row>
      <Row label="内容很长">
        <Popover title="很长的内容" trigger={<Button variant="secondary">在里面滚动</Button>}>
          {Array.from({ length: 30 }, (_, index) => (
            <div key={index}>第 {index + 1} 段：标题和底部的按钮不动，只有这里滚。</div>
          ))}
        </Popover>
      </Row>
    </>
  );
}
