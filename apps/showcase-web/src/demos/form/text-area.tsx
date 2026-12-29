import { useState } from "react";
import { TextArea } from "@/components/ui/text-area";
import { Surfaces } from "../../surfaces";

const FILLED = "想了解团队版的价格，以及是否支持按年付费。大约 30 人使用。";

export function TextAreaDemo() {
  const [text, setText] = useState("价格");
  return (
    <Surfaces>
      {(on) => (
        <>
          <TextArea
            on={on}
            label="留言"
            placeholder="简单说说你的需求"
            description="不超过 500 字"
            max={500}
          />
          <TextArea
            on={on}
            label="留言"
            defaultValue={FILLED}
            description="不超过 500 字"
            max={500}
          />
          <TextArea
            on={on}
            label="留言"
            value={text}
            onValueChange={setText}
            description="不超过 500 字"
            error={text.length < 10 && "至少写 10 个字，方便我们准备"}
            max={500}
          />
          <TextArea
            on={on}
            label="留言"
            defaultValue={FILLED}
            description="不超过 500 字"
            max={500}
            disabled
          />
          <TextArea
            on={on}
            label="超出字数，内容把框撑高"
            defaultValue={`${FILLED}\n\n${FILLED}\n${FILLED}`}
            description="不超过 50 字"
            max={50}
          />
          <TextArea on={on} label="不限字数，两行" placeholder="选填" rows={2} />
        </>
      )}
    </Surfaces>
  );
}
