import { CircleCheck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Banner } from "@ui/admin/banner";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { MultiSelect } from "@ui/admin/multi-select";
import { OptionCard } from "@ui/admin/option-card";
import { PageHeader } from "@ui/admin/page-header";
import { PageState } from "@ui/admin/page-state";
import { RadioGroup } from "@ui/admin/radio";
import { SelectField } from "@ui/admin/select-field";
import { Steps } from "@ui/admin/steps";
import { TextArea } from "@ui/admin/text-area";
import { TextField } from "@ui/admin/text-field";
import { toast } from "@ui/admin/toast";
import { BackButton } from "../components/back-button";
import { atMost, need, type Rules } from "./form-check.ts";
import { useUnloadWarning } from "./leave-dialog";
import { PageBody } from "./page-body";
import { SettingRow } from "./setting-row";
import { FormField, Pair, useForm } from "./use-form";
import { useHere } from "./use-here";
import { useScreen } from "./use-screen";

type Join = "approval" | "free";

export type TeamForm = {
  name: string;
  department: string | null;
  note: string;
  join: Join | null;
  role: string | null;
  admin: string | null;
  canInvite: boolean;
  shared: boolean;
  members: readonly string[];
};

const NAME_MAX = 20;
const NOTE_MAX = 100;
const ROLES = ["可编辑", "可评论", "仅查看"].map((label) => ({ value: label, label }));
const JOINS: readonly { value: Join; label: string; description: string }[] = [
  { value: "approval", label: "需要审批", description: "申请后由管理员同意。" },
  { value: "free", label: "自由加入", description: "组织内的人都能直接加入。" },
];

const RULES: Rules<TeamForm> = {
  name: (value) => need("请填写团队名称")(value) ?? atMost(value, NAME_MAX, "团队名称"),
  department: need("请选择所属部门"),
  note: (value) => atMost(value, NOTE_MAX, "团队介绍"),
  join: need("请选择谁能加入"),
  role: need("请选择新成员的角色"),
  admin: need("请选择管理员"),
};

/** 每一步检查自己的几项。最后一步只核对，点“创建团队”才提交 */
const STEPS: readonly { title: string; heading: string; keys: readonly (keyof TeamForm)[] }[] = [
  { title: "填写信息", heading: "填写信息", keys: ["name", "department", "note"] },
  { title: "设置权限", heading: "设置权限", keys: ["join", "role", "admin"] },
  { title: "邀请成员", heading: "邀请成员", keys: ["members"] },
  { title: "完成", heading: "核对信息", keys: [] },
];
const LAST = STEPS.length - 1;

/**
 * 新建团队：分步填写。能回到上一步，填好的不丢，最后一步之前都不提交。
 * 手机上“下一步”固定在底部，“保存并退出”排在卡片下面
 */
export function NewTeam({
  initial,
  step: opened = 0,
  departments,
  people,
  onSaveDraft,
  onCreate,
  onDone,
  onBack,
  onUnsavedChange,
}: {
  initial: TeamForm;
  /** 打开时停在第几步，从 0 开始。接着填上次没填完的时用 */
  step?: number;
  departments: readonly string[];
  people: readonly string[];
  /** 保存并退出时存下来，下次接着填。没成功时返回原因 */
  onSaveDraft: (values: TeamForm, step: number) => Promise<string | void>;
  onCreate: (values: TeamForm) => Promise<string | void>;
  /** 建好以后去看成员 */
  onDone: () => void;
  onBack: () => void;
  /** 有没有还没保存的修改，做法和 FormPage 一样 */
  onUnsavedChange?: (unsaved: boolean) => void;
}) {
  const form = useForm({ initial, rules: RULES });
  const { values, set } = form;
  const [step, setStep] = useState(opened);
  const [busy, setBusy] = useState<"saving" | "creating">();
  const [problem, setProblem] = useState<string>();
  const [done, setDone] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const unsaved = !done && (values !== initial || busy !== undefined);
  useUnloadWarning(unsaved);
  const report = useRef(onUnsavedChange);
  useEffect(() => {
    report.current = onUnsavedChange;
  });
  useEffect(() => {
    report.current?.(unsaved);
  }, [unsaved]);

  // 换了一步，焦点放到新一步的标题上，接着按 Tab 就是第一项
  const at = done ? STEPS.length : step;
  const before = useRef(at);
  useEffect(() => {
    if (before.current === at) return;
    before.current = at;
    const heading = box.current?.querySelector("h2");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus();
  }, [at]);

  const go = (next: number) => {
    setProblem(undefined);
    setStep(next);
  };
  const here = useHere();
  /** 做成了、人也还在这一页，才返回 true，接着往下走 */
  const run = async (kind: "saving" | "creating", request: () => Promise<string | void>) => {
    setProblem(undefined);
    setBusy(kind);
    const reason = await request().catch(() => "请再试一次");
    const word = kind === "saving" ? "保存" : "创建";
    const failure = reason && `没有${word}成功：${reason}`;
    if (!here.current) {
      if (failure) toast.error(`“${values.name.trim()}”${failure}`);
      else toast.success(`“${values.name.trim()}”已经${word}好了`);
      return false;
    }
    setBusy(undefined);
    if (failure) setProblem(failure);
    return !failure;
  };
  const submit = async () => {
    if (busy || !form.check(STEPS[step]?.keys)) return;
    if (step < LAST) return go(step + 1);
    if (await run("creating", () => onCreate(values))) setDone(true);
  };
  const saveAndLeave = async () => {
    if (!(await run("saving", () => onSaveDraft(values, step)))) return;
    // 已经存好了，接着换页面不用再问
    onUnsavedChange?.(false);
    onBack();
  };

  const formId = useId();
  const phone = useScreen() === "phone";
  const size = phone ? "lg" : "md";
  const leave = (
    <Button
      variant={phone ? "ghost" : "outline"}
      loading={busy === "saving"}
      disabled={busy === "creating"}
      onClick={saveAndLeave}
    >
      保存并退出
    </Button>
  );
  const steps = (
    <>
      {step > 0 && (
        <Button
          type="button"
          variant="outline"
          size={size}
          disabled={busy !== undefined}
          onClick={() => go(step - 1)}
        >
          上一步
        </Button>
      )}
      <Button
        type="submit"
        form={formId}
        size={size}
        loading={busy === "creating"}
        disabled={busy === "saving"}
      >
        {step < LAST ? "下一步" : "创建团队"}
      </Button>
    </>
  );

  const peopleOptions = people.map((label) => ({ value: label, label }));
  return (
    <PageBody
      bottom={phone && !done && steps}
      header={
        !phone && (
          <div className="mx-auto max-w-190">
            <PageHeader
              title="新建团队"
              leading={<BackButton onClick={() => !busy && onBack()} />}
              actions={!done && leave}
            />
          </div>
        )
      }
    >
      {phone && <PageHeader title="新建团队" />}
      <div ref={box} className="mx-auto flex max-w-190 flex-col gap-4 max-md:gap-3">
        <div inert={busy !== undefined}>
          <Steps items={STEPS} current={at} onSelect={done ? undefined : go} />
        </div>
        {problem && (
          <Banner
            tone="error"
            title={problem}
            message="填好的内容都还在，可以再试一次。"
            onClose={() => setProblem(undefined)}
          />
        )}
        {done ? (
          <Card title="团队已创建">
            <PageState
              icon={CircleCheck}
              title={`“${values.name.trim()}”可以用了`}
              message={
                values.members.length > 0
                  ? `已经邀请 ${values.members.length} 位成员，等他们同意。`
                  : "还没有邀请成员，随时可以在成员页里邀请。"
              }
              actions={<Button onClick={onDone}>查看成员</Button>}
            />
          </Card>
        ) : (
          <form
            id={formId}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <Card title={STEPS[step]?.heading} footer={!phone && steps}>
              <div inert={busy !== undefined} className="flex flex-col gap-5">
                {step === 0 && (
                  <>
                    <FormField
                      form={form}
                      name="name"
                      label="团队名称"
                      required
                      description={`最多 ${NAME_MAX} 个字`}
                    >
                      <TextField
                        size={size}
                        placeholder="例如：增长团队"
                        value={values.name}
                        onValueChange={(name) => set({ name })}
                      />
                    </FormField>
                    <FormField form={form} name="department" label="所属部门" required>
                      <SelectField
                        size={size}
                        placeholder="选择部门"
                        options={departments.map((label) => ({ value: label, label }))}
                        value={values.department}
                        onValueChange={(department) => set({ department })}
                      />
                    </FormField>
                    <FormField form={form} name="note" label="团队介绍">
                      <TextArea
                        placeholder="用一句话说明这个团队做什么"
                        value={values.note}
                        onValueChange={(note) => set({ note })}
                        max={NOTE_MAX}
                      />
                    </FormField>
                  </>
                )}
                {step === 1 && (
                  <>
                    <FormField form={form} name="join" label="谁能加入" required>
                      <RadioGroup value={values.join} onValueChange={(join) => set({ join })}>
                        <div className="grid gap-3 md:grid-cols-2">
                          {JOINS.map(({ value, label, description }) => (
                            <OptionCard
                              key={value}
                              value={value}
                              title={label}
                              description={description}
                            />
                          ))}
                        </div>
                      </RadioGroup>
                    </FormField>
                    <Pair>
                      <FormField form={form} name="role" label="新成员的角色" required>
                        <SelectField
                          size={size}
                          placeholder="选择角色"
                          options={ROLES}
                          value={values.role}
                          onValueChange={(role) => set({ role })}
                        />
                      </FormField>
                      <FormField form={form} name="admin" label="管理员" required>
                        <SelectField
                          size={size}
                          placeholder="选择管理员"
                          options={peopleOptions}
                          value={values.admin}
                          // 管理员本来就在团队里，不用再邀请
                          onValueChange={(admin) =>
                            set({ admin, members: values.members.filter((one) => one !== admin) })
                          }
                        />
                      </FormField>
                    </Pair>
                    <SettingRow
                      label="成员可以邀请别人"
                      description="关闭后只有管理员可以邀请。"
                      checked={values.canInvite}
                      onCheckedChange={(canInvite) => set({ canInvite })}
                    />
                    <SettingRow
                      label="对外共享"
                      description="打开后可以生成链接给组织以外的人。"
                      checked={values.shared}
                      onCheckedChange={(shared) => set({ shared })}
                    />
                  </>
                )}
                {step === 2 && (
                  <FormField
                    form={form}
                    name="members"
                    label="邀请谁"
                    description="团队创建后才会发出邀请。可以先跳过，以后再邀请"
                  >
                    <MultiSelect
                      size={size}
                      placeholder="选择成员"
                      options={peopleOptions.filter(({ value }) => value !== values.admin)}
                      value={values.members}
                      onValueChange={(members) => set({ members })}
                      clearable
                    />
                  </FormField>
                )}
                {step === LAST && (
                  <DescriptionList columns={2}>
                    <DescriptionItem label="团队名称">{values.name.trim()}</DescriptionItem>
                    <DescriptionItem label="所属部门">{values.department}</DescriptionItem>
                    <DescriptionItem label="团队介绍">{values.note.trim()}</DescriptionItem>
                    <DescriptionItem label="谁能加入">
                      {JOINS.find(({ value }) => value === values.join)?.label}
                    </DescriptionItem>
                    <DescriptionItem label="新成员的角色">{values.role}</DescriptionItem>
                    <DescriptionItem label="管理员">{values.admin}</DescriptionItem>
                    <DescriptionItem label="成员可以邀请别人">
                      {values.canInvite ? "可以" : "不可以"}
                    </DescriptionItem>
                    <DescriptionItem label="对外共享">
                      {values.shared ? "已打开" : "没有打开"}
                    </DescriptionItem>
                    <DescriptionItem label="邀请的成员">
                      {values.members.join("、")}
                    </DescriptionItem>
                  </DescriptionList>
                )}
              </div>
            </Card>
          </form>
        )}
        {phone && !done && <div className="self-center">{leave}</div>}
      </div>
    </PageBody>
  );
}
