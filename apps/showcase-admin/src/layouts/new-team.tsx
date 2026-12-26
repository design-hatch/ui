import { CircleCheck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DescriptionList } from "@/components/ui/description-list";
import { EmptyState } from "@/components/ui/empty-state";
import { MultiSelect } from "@/components/ui/multi-select";
import { OptionCard } from "@/components/ui/option-card";
import { PageHeader } from "@/components/ui/page-header";
import { RadioGroup } from "@/components/ui/radio";
import { SelectField } from "@/components/ui/select-field";
import { Steps } from "@/components/ui/steps";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import { atMost, need, type Rules } from "./form-check.ts";
import { useUnloadWarning } from "./leave-dialog";
import { PageBody } from "./page-body";
import { SettingRow } from "./setting-row";
import { Field, Pair, useForm } from "./use-form";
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
const STEPS: readonly { label: string; title: string; keys: readonly (keyof TeamForm)[] }[] = [
  { label: "填写信息", title: "填写信息", keys: ["name", "department", "note"] },
  { label: "设置权限", title: "设置权限", keys: ["join", "role", "admin"] },
  { label: "邀请成员", title: "邀请成员", keys: ["members"] },
  { label: "完成", title: "核对信息", keys: [] },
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
              type="form"
              title="新建团队"
              onBack={() => !busy && onBack()}
              actions={!done && leave}
            />
          </div>
        )
      }
    >
      {phone && <PageHeader type="form" title="新建团队" />}
      <div ref={box} className="mx-auto flex max-w-190 flex-col gap-4 max-md:gap-3">
        <div inert={busy !== undefined}>
          <Steps steps={STEPS} current={at} onSelect={done ? undefined : go} />
        </div>
        {problem && (
          <Banner
            tone="error"
            title={problem}
            description="填好的内容都还在，可以再试一次。"
            onClose={() => setProblem(undefined)}
          />
        )}
        {done ? (
          <Card title="团队已创建">
            <EmptyState
              icon={CircleCheck}
              title={`“${values.name.trim()}”可以用了`}
              description={
                values.members.length > 0
                  ? `已经邀请 ${values.members.length} 位成员，等他们同意。`
                  : "还没有邀请成员，随时可以在成员页里邀请。"
              }
              action={<Button onClick={onDone}>查看成员</Button>}
              className="self-center"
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
            <Card title={STEPS[step]?.title} footer={!phone && steps}>
              <div inert={busy !== undefined} className="flex flex-col gap-5">
                {step === 0 && (
                  <>
                    <Field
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
                    </Field>
                    <Field form={form} name="department" label="所属部门" required>
                      <SelectField
                        size={size}
                        placeholder="选择部门"
                        options={departments.map((label) => ({ value: label, label }))}
                        value={values.department}
                        onValueChange={(department) => set({ department })}
                      />
                    </Field>
                    <Field form={form} name="note" label="团队介绍">
                      <TextArea
                        placeholder="用一句话说明这个团队做什么"
                        value={values.note}
                        onValueChange={(note) => set({ note })}
                        max={NOTE_MAX}
                      />
                    </Field>
                  </>
                )}
                {step === 1 && (
                  <>
                    <Field form={form} name="join" label="谁能加入" required>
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
                    </Field>
                    <Pair>
                      <Field form={form} name="role" label="新成员的角色" required>
                        <SelectField
                          size={size}
                          placeholder="选择角色"
                          options={ROLES}
                          value={values.role}
                          onValueChange={(role) => set({ role })}
                        />
                      </Field>
                      <Field form={form} name="admin" label="管理员" required>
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
                      </Field>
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
                  <Field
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
                  </Field>
                )}
                {step === LAST && (
                  <DescriptionList
                    columns={2}
                    items={[
                      { label: "团队名称", value: values.name.trim() },
                      { label: "所属部门", value: values.department },
                      { label: "团队介绍", value: values.note.trim() },
                      {
                        label: "谁能加入",
                        value: JOINS.find(({ value }) => value === values.join)?.label,
                      },
                      { label: "新成员的角色", value: values.role },
                      { label: "管理员", value: values.admin },
                      { label: "成员可以邀请别人", value: values.canInvite ? "可以" : "不可以" },
                      { label: "对外共享", value: values.shared ? "已打开" : "没有打开" },
                      { label: "邀请的成员", value: values.members.join("、") },
                    ]}
                  />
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
