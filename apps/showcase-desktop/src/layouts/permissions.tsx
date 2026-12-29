import { useRef } from "react";
import { ActionRow } from "@/components/ui/action-row";
import { Button } from "@/components/ui/button";
import { useFocusKeep } from "@/components/ui/focus-return";
import type { IconComponent } from "@/components/ui/lib";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { Tag } from "@/components/ui/tag";
import { countWord } from "./count-word";

export type Permission = {
  key: string;
  title: string;
  /** 用来做什么，一句话 */
  description: string;
  icon: IconComponent;
  /** allowed 已经打开；optional 用到时再问也行；later 是选了“以后再开”的 */
  state: "allowed" | "needed" | "optional" | "later";
};

/**
 * 权限引导：去系统设置里打开，回来以后这里自己变。必须的几项都打开了才能点“完成”。
 * 打没打开由外面看，例如窗口重新有焦点时问一次系统
 */
export function Permissions({
  permissions,
  onOpenSettings,
  onPostpone,
  onLater,
  onDone,
}: {
  permissions: readonly Permission[];
  /** 打开系统设置里对应的那一页 */
  onOpenSettings: (key: string) => void;
  /** 这一项以后再开 */
  onPostpone: (key: string) => void;
  /** 都以后再说，关掉窗口 */
  onLater: () => void;
  onDone: () => void;
}) {
  const left = permissions.filter(({ state }) => state === "needed").length;
  const box = useRef<HTMLDivElement>(null);
  // 打开一项，它的按钮就没了：停到下一个要打开的，都好了停到“完成”
  const keep = useFocusKeep(
    box,
    () =>
      box.current?.querySelector<HTMLElement>("[data-needed]") ??
      box.current?.querySelector<HTMLElement>("[data-done] button"),
  );

  return (
    <div ref={box} {...keep} className="flex min-h-0 flex-1 flex-col gap-5 p-6">
      <div aria-live="polite" className="flex flex-col gap-1">
        <h1 className="text-ui-xl leading-ui-tight font-bold">
          {left
            ? `还需要打开${countWord(left)}项权限`
            : permissions.every(({ state }) => state === "allowed")
              ? "权限都打开了"
              : "必须的权限都打开了"}
        </h1>
        <p className="text-ui-sm text-ui-text-secondary">
          {left ? "在系统设置里勾选后，这里会自动更新，不用重启。" : "以后可以在系统设置里修改。"}
        </p>
      </div>
      <ScrollArea label="权限" className="min-h-0 flex-1">
        <ul className="flex flex-col">
          {permissions.map(({ key, title, description, icon: Icon, state }) => (
            <li key={key} className="flex items-center gap-3 py-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-ui-md bg-ui-brand-subtle text-ui-brand-text">
                <Icon size={16} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-ui-sm font-medium wrap-anywhere">{title}</span>
                <span className="text-ui-xs wrap-anywhere text-ui-text-secondary">
                  {description}
                </span>
              </div>
              {state === "allowed" && <Tag tone="success">已允许</Tag>}
              {state === "later" && <Tag>用到时再问</Tag>}
              {state === "needed" && (
                <Button
                  data-needed=""
                  variant="secondary"
                  size="sm"
                  aria-label={`去设置：${title}`}
                  onClick={() => onOpenSettings(key)}
                >
                  去设置
                </Button>
              )}
              {state === "optional" && (
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`以后再开：${title}`}
                  onClick={() => onPostpone(key)}
                >
                  以后再开
                </Button>
              )}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={onLater}>
          以后再说
        </Button>
        <div data-done="" className="ml-auto flex">
          <ActionRow
            primary={
              <Button disabled={left > 0} onClick={onDone}>
                完成
              </Button>
            }
          />
        </div>
      </div>
    </div>
  );
}
