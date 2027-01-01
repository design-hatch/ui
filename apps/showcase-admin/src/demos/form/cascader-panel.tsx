import { useState } from "react";
import { CascaderField, CascaderPanel } from "@ui/admin/cascader-panel";
import { FormItem } from "@ui/admin/form-item";
import { Row } from "../../row";
import { REGIONS } from "../../samples/region";

export function CascaderPanelDemo() {
  const [region, setRegion] = useState<string[] | null>(["浙江", "杭州", "西湖区"]);
  const [empty, setEmpty] = useState<string[] | null>(null);
  return (
    <>
      <Row label="面板">
        <div className="max-w-full rounded-ui-md bg-ui-bg-raised ground-ui-raised shadow-ui-lg">
          <CascaderPanel
            aria-label="地区"
            options={REGIONS}
            value={region}
            onValueChange={setRegion}
          />
        </div>
      </Row>
      <Row label="选择框">
        <CascaderField
          aria-label="地区"
          placeholder="选择地区"
          options={REGIONS}
          value={empty}
          onValueChange={setEmpty}
          className="w-62"
        />
        <CascaderField
          aria-label="地区"
          options={REGIONS}
          value={region}
          onValueChange={setRegion}
          clearable
          className="w-62"
        />
      </Row>
      <Row label="表单项里">
        <FormItem
          label="收货地区"
          {...(empty ? { description: "选到区或县" } : { error: "请选择收货地区" })}
          className="w-62"
        >
          <CascaderField options={REGIONS} value={empty} onValueChange={setEmpty} />
        </FormItem>
        <FormItem label="所在地区" description="审核通过后不能修改" disabled className="w-62">
          <CascaderField options={REGIONS} value={region} onValueChange={setRegion} />
        </FormItem>
      </Row>
      <Row label="状态">
        <CascaderField
          aria-label="正在读取"
          options={[]}
          value={null}
          onValueChange={() => {}}
          loading
          className="w-62"
        />
        <CascaderField
          aria-label="没有选项"
          options={[]}
          value={null}
          onValueChange={() => {}}
          className="w-62"
        />
      </Row>
    </>
  );
}
