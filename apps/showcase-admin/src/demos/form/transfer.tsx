import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { Transfer, type TransferOption } from "@/components/ui/transfer";
import { Row } from "../../row";

const SURNAMES = [..."张李王赵孙周吴郑陈黄徐刘林何高梁宋唐许邓韩冯曹彭"];
const GIVEN = ["明", "雨桐", "一诺", "子轩", "思远"];
const DEPARTMENTS = ["设计组", "研发组", "内容组", "客服组"];
const PEOPLE: readonly TransferOption[] = SURNAMES.map((surname, index) => ({
  value: `u${index}`,
  label: `${surname}${GIVEN[index % GIVEN.length]}`,
  ...(index === 4 && { disabled: true }),
}));
const MANY: readonly TransferOption[] = Array.from({ length: 800 }, (_, index) => ({
  value: `m${index}`,
  label: `${SURNAMES[index % SURNAMES.length]}${GIVEN[index % GIVEN.length]} ${index + 1}`,
  description: DEPARTMENTS[index % DEPARTMENTS.length] ?? "",
}));

export function TransferDemo() {
  const [members, setMembers] = useState(["u5", "u6", "u7"]);
  const [many, setMany] = useState<string[]>([]);
  const [none, setNone] = useState<string[]>([]);
  return (
    <>
      <Row label="分配成员">
        <Transfer
          aria-label="角色成员"
          searchPlaceholder="搜索成员"
          options={PEOPLE}
          value={members}
          onValueChange={setMembers}
        />
      </Row>
      <Row label="800 项">
        <Transfer
          aria-label="参加的人"
          searchPlaceholder="搜索姓名或部门"
          options={MANY}
          value={many}
          onValueChange={setMany}
        />
      </Row>
      <Row label="表单项里">
        <FormItem
          label="审批人"
          required
          {...(none.length ? { description: "按顺序审批" } : { error: "请至少选择一位审批人" })}
          className="w-full"
        >
          <Transfer
            titles={["全部成员", "审批人"]}
            searchPlaceholder="搜索成员"
            options={PEOPLE}
            value={none}
            onValueChange={setNone}
          />
        </FormItem>
      </Row>
      <Row label="窄的地方">
        <div className="w-80">
          <Transfer
            aria-label="角色成员"
            searchPlaceholder="搜索成员"
            options={PEOPLE}
            value={members}
            onValueChange={setMembers}
          />
        </div>
      </Row>
      <Row label="禁用">
        <Transfer
          aria-label="角色成员"
          searchPlaceholder="搜索成员"
          options={PEOPLE}
          value={members}
          onValueChange={setMembers}
          disabled
        />
      </Row>
    </>
  );
}
