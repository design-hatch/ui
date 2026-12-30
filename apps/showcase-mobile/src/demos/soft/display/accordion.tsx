import { useState } from "react";
import { View } from "react-native";
import { Accordion, AccordionItem } from "@ui/mobile-soft/accordion";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

const QUESTIONS = ["怎么换手机号？", "收不到验证码怎么办？"];

export function AccordionDemo() {
  const [open, setOpen] = useState<string>();
  return (
    <Section title="折叠面板">
      <Accordion>
        <AccordionItem title="怎么修改密码？" defaultExpanded testID="accordion-1">
          在“设置”里打开“账号与安全”，点“修改密码”，按提示验证后即可更改。
        </AccordionItem>
        <AccordionItem title="怎么导出数据？" testID="accordion-2">
          <View className="flex-row flex-wrap gap-2">
            {["也可以", "放其他", "组件"].map((label) => (
              <Tag key={label} label={label} />
            ))}
          </View>
        </AccordionItem>
        <AccordionItem title="怎么注销账号？" disabled>
          禁用时不能展开。
        </AccordionItem>
      </Accordion>
      <Text className="text-soft-xs text-soft-text-secondary">由外面控制：同时只展开一项</Text>
      <Accordion>
        {QUESTIONS.map((title) => (
          <AccordionItem
            key={title}
            title={title}
            expanded={open === title}
            onExpandedChange={(expanded) => setOpen(expanded ? title : undefined)}
          >
            展开后显示的内容，可以是一段文字，也可以放其他组件。
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}
