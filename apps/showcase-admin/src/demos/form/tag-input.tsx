import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { TagInput } from "@/components/ui/tag-input";
import { Row } from "../../row";

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

export function TagInputDemo() {
  const [empty, setEmpty] = useState<string[]>([]);
  const [emails, setEmails] = useState(["zhang@example.com", "li@example.com", "wang@example.com"]);
  const [wrong, setWrong] = useState(["zhang@example.com", "li@example.com", "wang@example"]);
  const [words, setWords] = useState(["夏季", "新品"]);
  const [guests, setGuests] = useState(["zhang@example.com"]);
  const [repeated, setRepeated] = useState<string[]>([]);
  return (
    <>
      <Row label="未填、已填">
        <TagInput
          aria-label="邮箱"
          placeholder="输入邮箱，按回车添加"
          value={empty}
          onValueChange={setEmpty}
          validate={isEmail}
          className="w-75"
        />
        <TagInput
          aria-label="邮箱"
          value={emails}
          onValueChange={setEmails}
          validate={isEmail}
          className="w-75"
        />
      </Row>
      <Row label="格式不对">
        <TagInput
          aria-label="邮箱"
          value={wrong}
          onValueChange={setWrong}
          validate={isEmail}
          className="w-75"
        />
      </Row>
      <Row label="表单项里">
        <FormItem label="关键词" description="按回车或逗号添加" className="w-75">
          <TagInput value={words} onValueChange={setWords} placeholder="输入关键词" />
        </FormItem>
        <FormItem
          label="抄送给"
          {...(!wrong.every(isEmail) && { error: "红色的邮箱不完整，请改好再发送" })}
          className="w-75"
        >
          <TagInput value={wrong} onValueChange={setWrong} validate={isEmail} />
        </FormItem>
      </Row>
      <Row label="手机上的表单里">
        <TagInput
          size="lg"
          aria-label="关键词"
          value={words}
          onValueChange={setWords}
          placeholder="输入关键词"
          className="w-80"
        />
      </Row>
      <Row label="空格也分开，写出重复的">
        <FormItem
          label="邀请谁"
          description={
            repeated.length > 0 ? `${repeated.join("、")} 已经填过` : "用空格、逗号或回车隔开"
          }
          className="w-75"
        >
          <TagInput
            spaced
            value={guests}
            onValueChange={setGuests}
            onRepeat={setRepeated}
            validate={isEmail}
          />
        </FormItem>
      </Row>
      <Row label="禁用">
        <TagInput
          aria-label="邮箱"
          value={emails}
          onValueChange={setEmails}
          disabled
          className="w-75"
        />
        <TagInput
          aria-label="邮箱"
          placeholder="没有填写"
          value={[]}
          onValueChange={() => {}}
          disabled
          className="w-75"
        />
      </Row>
    </>
  );
}
