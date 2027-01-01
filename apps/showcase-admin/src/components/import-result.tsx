import type { ReactNode } from "react";
import { ActionTarget, type Target } from "@ui/admin/action-target";
import { Banner } from "@ui/admin/banner";
import { buttonClass } from "@ui/admin/button";
import { cx } from "@ui/admin/lib";

const TONES = { success: "success", partial: "warning", failed: "error" } as const;

type Props = {
  /** 全部成功、部分失败、全部失败 */
  type: keyof typeof TONES;
  /** 直接说结果，例如“有 12 行没有导入” */
  title: string;
  /** 写入了多少、接下来怎么办，例如“已写入 1,268 行。下载失败的行，改好后重新上传。” */
  message?: ReactNode;
  /** 能解决问题的操作，例如“下载失败的行”“重新上传”。下载传 href，就是一个链接 */
  actions?: readonly (Target & { label: string })[];
  className?: string;
};

/** 导入结果 ImportResult：批量导入完成后显示。部分失败时，成功的先入库，失败的行可以下载，改好后再传 */
export const ImportResult = ({ type, title, message, actions = [], className }: Props) => (
  <Banner
    tone={TONES[type]}
    title={title}
    message={message}
    actions={
      actions.length > 0 &&
      actions.map(({ label, ...target }) => (
        <ActionTarget
          key={label}
          {...target}
          className={buttonClass({ variant: "outline", size: "sm" })}
        >
          {label}
        </ActionTarget>
      ))
    }
    className={cx("gap-3 p-4", className)}
    classNames={{ content: "min-w-40 gap-1", actions: "shrink flex-wrap gap-2" }}
  />
);
