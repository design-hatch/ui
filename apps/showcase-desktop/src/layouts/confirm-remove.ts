import type { RefObject } from "react";
import { confirm } from "@/components/ui/dialog";
import { tabStopIn } from "@/components/ui/focus-return";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";

/**
 * 永久删除前先问一句。确认以后等服务器删完再关，没删成时原因写在确认框里；
 * 等的时候去了别的页面，确认框跟着没了，就用轻提示说
 */
export const confirmRemove = ({
  names,
  unit,
  run,
  here,
  box,
}: {
  names: readonly string[];
  /** 选了几个时怎么说，例如“个文件”“张照片” */
  unit: string;
  run: () => Promise<string | undefined>;
  /** 人还在不在这一页，见 use-here.ts */
  here: RefObject<boolean>;
  /** 装着列表的一层：删完以后焦点停到接上来的那一项 */
  box: RefObject<HTMLElement | null>;
}) => {
  const what = names.length === 1 ? `“${names[0]}”` : ` ${names.length} ${unit}`;
  return confirm({
    danger: true,
    title: `永久删除${what}？`,
    description: "删除后不能恢复。",
    primary: {
      label: "永久删除",
      onClick: async () => {
        const reason = await attempt(run);
        if (!reason) toast.success(`已删除${what}`);
        else if (!here.current) toast.error(`没有删除${what}：${reason}`);
        return reason;
      },
    },
    focusAfterClose: () => tabStopIn(box.current),
  });
};
