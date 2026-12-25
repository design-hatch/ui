import { useState } from "react";
import { TextArea } from "@/components/ui/text-area";
import { Section } from "../section";

export function TextAreaDemo() {
  const [text, setText] = useState("");
  const [short, setShort] = useState("内容太短");
  return (
    <Section title="多行文本">
      <TextArea
        label="说明"
        value={text}
        onChangeText={setText}
        placeholder="请输入说明"
        requirement="选填"
        maxLength={200}
        testID="text-area"
      />
      <TextArea
        label="说明"
        value={short}
        onChangeText={setShort}
        error={short.length < 10 ? "至少需要 10 个字" : undefined}
        maxLength={200}
      />
      <TextArea label="说明" value="" placeholder="请输入说明" maxLength={200} disabled />
      <TextArea
        label="问题描述"
        value=""
        requirement="必填"
        helper="写得越具体，解决得越快。不限字数时不显示计数"
      />
    </Section>
  );
}
