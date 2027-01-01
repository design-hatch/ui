import { useState } from "react";
import { FormItem } from "@ui/admin/form-item";
import { TreeSelectField, TreeSelectPanel } from "@ui/admin/tree-select-panel";
import { Row } from "../../row";
import { DEPARTMENT_TREE, withoutCount } from "../../samples/tree";

const DEPARTMENTS = withoutCount(DEPARTMENT_TREE);

export function TreeSelectPanelDemo() {
  const [one, setOne] = useState<string | null>("design");
  const [some, setSome] = useState<string[]>(["design", "content", "service"]);
  const [none, setNone] = useState<string[]>([]);
  return (
    <>
      <Row label="面板">
        <div className="rounded-ui-md bg-ui-bg-raised ground-ui-raised shadow-ui-lg">
          <TreeSelectPanel
            aria-label="部门"
            searchPlaceholder="搜索部门"
            nodes={DEPARTMENTS}
            value={one}
            onValueChange={setOne}
            className="h-73 w-70"
          />
        </div>
      </Row>
      <Row label="单选">
        <TreeSelectField
          aria-label="部门"
          placeholder="选择部门"
          searchPlaceholder="搜索部门"
          nodes={DEPARTMENTS}
          value={one}
          onValueChange={setOne}
          clearable
          className="w-62"
        />
      </Row>
      <Row label="多选">
        <TreeSelectField
          multiple
          aria-label="部门"
          placeholder="选择部门"
          searchPlaceholder="搜索部门"
          nodes={DEPARTMENTS}
          value={some}
          onValueChange={setSome}
          clearable
          className="w-75"
        />
      </Row>
      <Row label="表单项里">
        <FormItem
          label="可见部门"
          {...(none.length
            ? { description: "选中的部门能看到这份内容" }
            : { error: "请至少选择一个部门" })}
          className="w-75"
        >
          <TreeSelectField
            multiple
            nodes={DEPARTMENTS}
            searchPlaceholder="搜索部门"
            value={none}
            onValueChange={setNone}
          />
        </FormItem>
        <FormItem label="所属部门" disabled className="w-75">
          <TreeSelectField multiple nodes={DEPARTMENTS} value={some} onValueChange={setSome} />
        </FormItem>
      </Row>
    </>
  );
}
