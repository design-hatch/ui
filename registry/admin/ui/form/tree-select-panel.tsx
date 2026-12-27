"use client";

import { cx } from "@/components/ui/lib";
import { PanelFooter } from "@/components/ui/panel-footer";
import { PickerField, type PickerFieldBase } from "@/components/ui/parts/picker-field";
import { Tree, type TreeNode, type TreeProps } from "@/components/ui/tree";
import {
  canUncheck,
  countChecked,
  checkedTops,
  clearChecks,
  findTreeNode,
  toggleCheck,
} from "@/components/ui/parts/tree-data";

/** 和 Tree 一样，多一个默认的搜索 */
export type TreeSelectPanelProps = TreeProps;

/**
 * 树选择面板 TreeSelectPanel：层级深浅不一时用，例如部门。上面搜索，下面是树，单选、勾选都可以。
 * 要输入框的用 TreeSelectField
 */
export function TreeSelectPanel({
  searchPlaceholder = "搜索",
  className,
  ...tree
}: TreeSelectPanelProps) {
  return (
    <div className={cx("flex min-w-70 flex-col p-1", className)}>
      <Tree {...tree} searchPlaceholder={searchPlaceholder} className="min-h-0 flex-1" />
    </div>
  );
}

export type TreeSelectFieldProps = PickerFieldBase & {
  nodes: readonly TreeNode[];
  /** 例如“搜索部门” */
  searchPlaceholder?: string;
  /** 展开 lazy 的一项时调用，和 Tree 一样 */
  onLoad?: (value: string) => Promise<unknown>;
} & (
    | {
        multiple?: false;
        /** 没有选时是 null */
        value: string | null;
        /** 能清除时，清除后是 null */
        onValueChange: (value: string | null) => void;
      }
    | {
        /** 能选几个。整个部门都勾上时，框里只写这个部门 */
        multiple: true;
        /** 勾上的最末一级。也可以写上级，等于写它下面的全部 */
        value: readonly string[];
        /** 只给最末一级 */
        onValueChange: (value: string[]) => void;
      }
  );

/** 树选择 TreeSelectField：点开是树选择面板。单选选好就收起，多选勾选后不关 */
export function TreeSelectField(props: TreeSelectFieldProps) {
  const {
    nodes,
    searchPlaceholder,
    onLoad,
    clearable = false,
    multiple,
    value,
    onValueChange,
    ...field
  } = props;
  const panel = {
    nodes,
    onLoad,
    searchPlaceholder,
    "aria-label": field["aria-label"] ?? field.placeholder ?? "选项",
    className: "max-h-80 min-h-0",
  };

  if (!props.multiple) {
    const node = props.value === null ? undefined : findTreeNode(nodes, props.value)?.node;
    return (
      <PickerField
        {...field}
        picked={node?.label ?? null}
        values={props.value === null ? [] : [props.value]}
        onClear={clearable && node ? () => props.onValueChange(null) : undefined}
        focusOn={FOCUS_ON}
      >
        {(close) => (
          <TreeSelectPanel
            {...panel}
            value={props.value}
            onValueChange={(next) => {
              props.onValueChange(next);
              close();
            }}
          />
        )}
      </PickerField>
    );
  }

  const picked = checkedTops(nodes, props.value);
  const clear = () => props.onValueChange(clearChecks(nodes, props.value));
  const canClear = picked.some(canUncheck);
  return (
    <PickerField
      {...field}
      picked={picked.map((node) => ({ ...node, fixed: !canUncheck(node) }))}
      values={props.value}
      onRemove={(removed) => {
        const node = picked.find((item) => item.value === removed);
        if (node) props.onValueChange(toggleCheck(nodes, props.value, node));
      }}
      onClear={clearable && canClear ? clear : undefined}
      focusOn={FOCUS_ON}
    >
      {(close) => (
        <>
          <TreeSelectPanel
            {...panel}
            multiple
            value={props.value}
            onValueChange={props.onValueChange}
          />
          <div className="px-1 pb-1">
            <PanelFooter
              count={countChecked(nodes, props.value)}
              canClear={canClear}
              onClear={clear}
              onDone={close}
            />
          </div>
        </>
      )}
    </PickerField>
  );
}

const FOCUS_ON = ["input", "[role=treeitem][tabindex='0']"];
