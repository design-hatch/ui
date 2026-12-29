import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { FormItem } from "@/components/ui/form-item";
import { Row } from "../../row";
import { PRESETS } from "../../samples/colors";

export function ColorFieldDemo() {
  const [color, setColor] = useState("#257DE0");
  return (
    <>
      <Row label="默认">
        <ColorField
          aria-label="标签颜色"
          presets={PRESETS}
          value={color}
          onValueChange={setColor}
          className="w-44"
        />
        <Button variant="outline" onClick={() => setColor("#1F9D55")}>
          从外面换成绿色
        </Button>
      </Row>
      <Row label="状态">
        <ColorField
          aria-label="错误"
          error
          value={color}
          onValueChange={setColor}
          className="w-44"
        />
        <ColorField
          aria-label="禁用"
          disabled
          value={color}
          onValueChange={setColor}
          className="w-44"
        />
      </Row>
      <Row label="表单项里">
        <FormItem
          label="主题色"
          required
          description="按钮和链接用它"
          error={color === "#FFFFFF" ? "白色在页面上看不见，换一种颜色" : undefined}
          className="w-80"
        >
          <ColorField presets={PRESETS} value={color} onValueChange={setColor} />
        </FormItem>
        <FormItem label="整项禁用" disabled className="w-80">
          <ColorField value={color} onValueChange={setColor} />
        </FormItem>
      </Row>
    </>
  );
}
