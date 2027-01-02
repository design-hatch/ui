import { Lock, Plus } from "lucide-react";
import { useRef } from "react";
import { Button } from "@ui/admin/button";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { IconButton } from "@ui/admin/icon-button";
import { cx } from "@ui/admin/lib";
import { Tabs } from "@ui/admin/tabs";

export type ViewItem = {
  value: string;
  label: string;
  /** 这个视图里有多少条 */
  count?: number;
  /** 大家共用、自己不能改的，前面加一把锁 */
  locked?: boolean;
};

type Props = {
  views: readonly ViewItem[];
  value: string;
  onValueChange: (value: string) => void;
  /** 当前视图的筛选、排序或列设置改过，还没保存：名称旁边出现圆点，右边出现“还原”和“保存到视图” */
  modified?: boolean;
  onReset?: () => void;
  /** 当前视图不能改时不传，只留“还原” */
  onSave?: () => void;
  /** 正在保存 */
  saving?: boolean;
  /** 把现在的条件存成新视图。传了才有加号 */
  onCreate?: () => void;
  /** 读屏念的名称 */
  label?: string;
  className?: string;
};

/** 视图栏 ViewBar：把常用的筛选、排序和列设置存成视图。放进 PageHeader，接在标题右边 */
export function ViewBar({
  views,
  value,
  onValueChange,
  modified = false,
  onReset,
  onSave,
  saving = false,
  onCreate,
  label = "视图",
  className,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  // 点完“还原”“保存到视图”，两个按钮会一起消失，焦点回到当前视图
  const focus = useFocusKeep(box, () =>
    box.current?.querySelector<HTMLElement>("[role=tab][aria-selected=true]"),
  );
  return (
    <div ref={box} {...focus} className={cx("min-w-0 flex-1", className)}>
      <Tabs
        variant="pill"
        label={label}
        value={value}
        onValueChange={onValueChange}
        items={views.map(({ value: own, label: text, count, locked }) => ({
          value: own,
          label: text,
          icon: locked ? Lock : undefined,
          badge: (
            <>
              {count !== undefined && <Count selected={own === value} value={count} />}
              {own === value && modified && <Changed />}
            </>
          ),
        }))}
        trailing={
          <>
            {onCreate && <IconButton icon={Plus} label="新建视图" size="sm" onClick={onCreate} />}
            {modified && (
              <div className="ml-auto flex shrink-0 items-center gap-1 pl-2 max-md:basis-full max-md:justify-end">
                {onReset && (
                  <Button variant="ghost" size="sm" disabled={saving} onClick={onReset}>
                    还原
                  </Button>
                )}
                {onSave && (
                  <Button variant="secondary" size="sm" loading={saving} onClick={onSave}>
                    保存到视图
                  </Button>
                )}
              </div>
            )}
          </>
        }
        // 手机上“保存到视图”放到下一行，不挤掉视图
        classNames={{ header: "max-md:flex-wrap", list: "max-md:flex-1" }}
      />
    </div>
  );
}

const Count = ({ selected, value }: { selected: boolean; value: number }) => (
  <span
    className={cx(
      "font-ui-number text-ui-xs font-ui-regular",
      !selected && "text-ui-text-tertiary",
    )}
  >
    {value.toLocaleString("en-US")}
  </span>
);

/** 改过没保存 */
const Changed = () => (
  <>
    <span className="size-1.5 rounded-ui-full bg-ui-border-selected forced-colors:bg-[Highlight]" />
    <span className="sr-only">，有改动</span>
  </>
);
