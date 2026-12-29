import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SelectField, type SelectOption } from "@/components/ui/select-field";
import { White } from "../../row";
import { submitted, Surfaces } from "../../surfaces";

type Size = "s" | "m" | "l" | "xl";
const SIZES: SelectOption<Size>[] = [
  { value: "s", label: "1 到 9 人" },
  { value: "m", label: "10 到 50 人" },
  { value: "l", label: "51 到 200 人" },
  { value: "xl", label: "200 人以上", disabled: true },
];

const CITIES = [
  "Amsterdam",
  "Bangkok",
  "Berlin",
  "Chicago",
  "Dubai",
  "Helsinki",
  "Istanbul",
  "Lisbon",
  "London",
  "Madrid",
  "Melbourne",
  "Osaka",
  "Paris",
  "Seoul",
  "Singapore",
  "Sydney",
  "Tokyo",
  "Toronto",
].map((name) => ({ value: name.toLowerCase(), label: name }));

export function SelectFieldDemo() {
  const [size, setSize] = useState<Size | null>(null);
  const [result, setResult] = useState("");
  return (
    <div className="flex flex-col gap-8">
      <Surfaces>
        {(on) => (
          <>
            <SelectField
              on={on}
              label="团队人数"
              options={SIZES}
              description="用来推荐合适的方案"
            />
            <SelectField
              on={on}
              label="团队人数"
              options={SIZES}
              defaultValue="m"
              description="用来推荐合适的方案"
            />
            <SelectField
              on={on}
              label="团队人数"
              options={SIZES}
              value={size}
              onValueChange={setSize}
              description="选好以后，错误就换回说明"
              error={!size && "请选择团队人数"}
            />
            <SelectField
              on={on}
              label="团队人数"
              options={SIZES}
              defaultValue="m"
              description="用来推荐合适的方案"
              disabled
            />
            <SelectField on={on} label="选项很多" options={CITIES} placeholder="选择城市" />
            <SelectField
              on={on}
              label="文字很长"
              options={[
                {
                  value: "long",
                  label: "公司规模较大，下面还有几家子公司，需要按部门分开管理成员和账单",
                },
                { value: "short", label: "只有一个团队" },
              ]}
              defaultValue="long"
            />
          </>
        )}
      </Surfaces>
      <White>
        <form
          className="flex max-w-90 flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setResult(submitted(event.currentTarget));
          }}
          onReset={() => setResult("")}
        >
          <SelectField on="panel" label="城市" name="city" options={CITIES} required />
          <div className="flex gap-3">
            <Button type="submit">提交</Button>
            <Button type="reset" variant="secondary">
              重置
            </Button>
          </div>
          <output className="text-ui-sm text-ui-text-secondary">{result}</output>
        </form>
      </White>
    </div>
  );
}
