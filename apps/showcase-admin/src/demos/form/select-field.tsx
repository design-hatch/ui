import { Archive, FileText, Funnel, Globe } from "lucide-react";
import { useState } from "react";
import { SelectField } from "@/components/ui/select-field";
import { Row } from "../../row";

const STATUSES = ["全部", "启用", "进行中", "待处理", "停用"].map((label) => ({
  value: label,
  label,
}));
const TYPES = [
  { value: "doc", label: "文档", icon: FileText },
  { value: "site", label: "网站", icon: Globe, description: "公开后所有人能看到" },
  { value: "archive", label: "归档", icon: Archive, disabled: true },
];
const CITIES = [
  {
    label: "常用",
    options: ["上海", "杭州"].map((label) => ({ value: label, label })),
  },
  {
    label: "全部",
    options: ["北京", "成都", "广州", "南京", "青岛", "深圳", "苏州", "武汉", "厦门", "西安"].map(
      (label) => ({ value: label, label }),
    ),
  },
];

export function SelectFieldDemo() {
  const [status, setStatus] = useState("全部");
  const [type, setType] = useState<string | null>(null);
  const [city, setCity] = useState<string | null>("杭州");
  return (
    <>
      <Row label="高度">
        {(["sm", "md", "lg"] as const).map((size) => (
          <SelectField
            key={size}
            aria-label="类型"
            size={size}
            options={TYPES}
            value={type}
            onValueChange={setType}
            className="w-50"
          />
        ))}
      </Row>
      <Row label="工具栏里">
        <SelectField
          prefix="状态"
          options={STATUSES}
          value={status}
          onValueChange={setStatus}
          className="w-34"
        />
        <SelectField
          prefix="状态"
          icon={Funnel}
          options={STATUSES}
          value={status}
          onValueChange={setStatus}
          className="w-44"
        />
      </Row>
      <Row label="分组、搜索">
        <SelectField
          aria-label="城市"
          placeholder="选择城市"
          options={CITIES}
          value={city}
          onValueChange={setCity}
          clearable
          className="w-50"
        />
      </Row>
      <Row label="状态">
        <SelectField
          aria-label="正在读取"
          options={[]}
          value={null}
          onValueChange={() => {}}
          loading
          className="w-50"
        />
        <SelectField
          aria-label="没有选项"
          options={[]}
          value={null}
          onValueChange={() => {}}
          className="w-50"
        />
        <SelectField
          aria-label="错误"
          options={STATUSES}
          value={null}
          onValueChange={() => {}}
          error
          className="w-50"
        />
        <SelectField
          aria-label="禁用"
          options={STATUSES}
          value="启用"
          onValueChange={() => {}}
          disabled
          className="w-50"
        />
      </Row>
    </>
  );
}
