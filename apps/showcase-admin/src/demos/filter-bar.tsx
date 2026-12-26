import { Building2, CircleDot, User } from "lucide-react";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { FilterBar } from "@/components/ui/filter-bar";
import { SearchField } from "@/components/ui/search-field";
import { TableToolbar } from "@/components/ui/table-toolbar";
import { DEPARTMENTS } from "../samples/content";

const FIELDS = [
  { key: "status", label: "状态", icon: CircleDot, options: ["启用", "进行中", "待处理", "停用"] },
  { key: "owner", label: "负责人", icon: User, options: ["张三", "李四", "王五", "赵六"] },
  { key: "department", label: "部门", icon: Building2, options: DEPARTMENTS },
];

export function FilterBarDemo() {
  const [conditions, setConditions] = useState<{ key: string; values: string[] }[]>([
    { key: "status", values: ["启用", "进行中"] },
    { key: "owner", values: ["张三"] },
  ]);
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const editor = (key: string, values: string[], options: string[]) => (
    <div className="flex flex-col gap-2 p-1">
      {options.map((option) => (
        <Checkbox
          key={option}
          checked={values.includes(option)}
          onCheckedChange={(checked) =>
            setConditions((all) =>
              all.map((item) =>
                item.key === key
                  ? {
                      key,
                      values: options.filter((one) =>
                        one === option ? checked : values.includes(one),
                      ),
                    }
                  : item,
              ),
            )
          }
        >
          {option}
        </Checkbox>
      ))}
    </div>
  );
  return (
    <TableToolbar framed>
      <SearchField value={query} onValueChange={setQuery} placeholder="搜索名称" className="w-60" />
      <FilterBar
        className="w-full"
        conditions={conditions.flatMap(({ key, values }) => {
          const field = FIELDS.find((item) => item.key === key);
          return field
            ? { key, field: field.label, value: values, editor: editor(key, values, field.options) }
            : [];
        })}
        onRemove={(key) => setConditions((all) => all.filter((item) => item.key !== key))}
        onClear={() => setConditions([])}
        fields={FIELDS.filter(({ key }) => !conditions.some((item) => item.key === key))}
        onAdd={(key) => {
          setConditions((all) => [...all, { key, values: [] }]);
          setEditing(key);
        }}
        editing={editing}
        onEditingChange={setEditing}
      />
    </TableToolbar>
  );
}
