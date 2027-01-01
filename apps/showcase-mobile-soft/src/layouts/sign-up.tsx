import { type ReactNode, useState } from "react";
import { Keyboard, ScrollView, View } from "react-native";
import { Banner } from "@ui/mobile-soft/banner";
import { Button } from "@ui/mobile-soft/button";
import { Calendar } from "@ui/mobile-soft/calendar";
import { addDays, dayNumber, formatDay } from "@ui/base-native/date";
import { DescriptionItem, DescriptionList } from "@ui/mobile-soft/description-list";
import { Dialog } from "@ui/mobile-soft/dialog";
import { Picker } from "@ui/mobile-soft/picker";
import { QuickDate } from "../components/quick-date";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { SelectField } from "@ui/mobile-soft/select-field";
import { Steps } from "@ui/mobile-soft/steps";
import { TextField } from "@ui/mobile-soft/text-field";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { TextButton } from "@ui/mobile-soft/text-button";
import { DoubleActionBar, InfoActionBar } from "../components/action-bars";
import type { Activity } from "./activity-detail";
import { resultLook } from "./result-look";

export type SignUpForm = {
  date: Date;
  name: string;
  phone: string;
  /** 没选是空字符串 */
  experience: string;
  emergency: string;
};

export type SignUpStep = 0 | 1 | 2;
export type SignUpStatus = "idle" | "loading" | "failed";

const STEPS = [{ title: "选择日期" }, { title: "填写参加人" }, { title: "确认信息" }];
const EXPERIENCES = ["第一次参加", "走过一两次", "经常走"].map((label) => ({
  value: label,
  label,
}));
const SUBMIT: Record<SignUpStatus, string> = {
  idle: "提交报名",
  loading: "正在提交",
  failed: "没成功，点这里重试",
};

/** 最近的四个日子：今天、明天，再加后面最近的周六和周日 */
function quickDays(today: Date) {
  const weekend = [2, 3, 4, 5, 6, 7, 8].filter((offset) =>
    [0, 6].includes(addDays(today, offset).getDay()),
  );
  return [0, 1, ...weekend.slice(0, 2)].map((offset) => {
    const date = addDays(today, offset);
    const [, weekday = ""] = formatDay(date).split(" ");
    return { date, label: ["今天", "明天"][offset] ?? weekday };
  });
}

function check({ name, phone, experience }: SignUpForm) {
  const digits = phone.replace(/\s/g, "");
  return {
    name: name.trim() === "" ? "请填写姓名" : undefined,
    phone:
      digits === ""
        ? "请填写手机号"
        : /^1\d{10}$/.test(digits)
          ? undefined
          : "手机号是 1 开头的 11 位数字",
    experience: experience === "" ? "请选择经验" : undefined,
  };
}

/** 138 0000 0000 */
const formatPhone = (phone: string) =>
  phone.replace(/\s/g, "").replace(/^(\d{3})(\d{4})(\d{4})$/, "$1 $2 $3");

const sameDay = (a: Date, b: Date) => dayNumber(a) === dayNumber(b);

/** 没提交成功的原因，写在确认页最上面 */
export type SignUpFailure = {
  title: string;
  message?: string;
  /** 再试也不会成功，例如已经报过名。按钮不再是重试，换成“查看活动” */
  final?: boolean;
};

export type SignUpPageProps = {
  activity: Pick<Activity, "title" | "day" | "time" | "place">;
  /** 日期从这一天开始选 */
  today: Date;
  /** 打开时填好的内容，例如登录信息里的姓名、手机号 */
  initialForm: SignUpForm;
  initialStep?: SignUpStep;
  initialStatus?: SignUpStatus;
  onBack: () => void;
  /** 改过任何一项就通知，离开前要不要先问一声由外面决定 */
  onFormChange?: (form: SignUpForm) => void;
  /** 成功以后由外面离开这一页；没成功就返回原因。抛出错误也算没成功，只是说不出原因 */
  onSubmit: (form: SignUpForm) => Promise<SignUpFailure | undefined>;
  onViewActivity: () => void;
};

/** 设计稿“表单”：分步的选日期、填写、确认、提交中、没提交成功 */
export function SignUpPage({
  activity,
  today,
  initialForm,
  initialStep = 0,
  initialStatus = "idle",
  onBack,
  onFormChange,
  onSubmit,
  onViewActivity,
}: SignUpPageProps) {
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState<SignUpStep>(initialStep);
  const [status, setStatus] = useState(initialStatus);
  const [failure, setFailure] = useState<SignUpFailure>();
  const { scrolled, onScroll, reset } = useScrolled();

  const change = (patch: Partial<SignUpForm>) => {
    const next = { ...form, ...patch };
    setForm(next);
    onFormChange?.(next);
  };
  const go = (next: SignUpStep) => {
    Keyboard.dismiss();
    setStep(next);
    setStatus("idle");
    setFailure(undefined);
    reset();
  };
  const submit = async () => {
    setStatus("loading");
    try {
      const reason = await onSubmit(form);
      if (!reason) return;
      setFailure(reason);
    } catch {
      // 请求库多半用抛错表示失败。不接住，按钮会一直停在“正在提交”，哪里都去不了
      setFailure(undefined);
    }
    setStatus("failed");
  };

  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        title="报名"
        leading={<TopBarBack onPress={onBack} disabled={status === "loading"} />}
        scrolled={scrolled}
        footer={<Steps variant="compact" items={STEPS} current={step} className="px-4 pb-3 pt-2" />}
      />
      {step === 0 && (
        <DateStep
          activity={activity}
          today={today}
          date={form.date}
          onChange={(date) => change({ date })}
          onScroll={onScroll}
          onNext={() => go(1)}
        />
      )}
      {step === 1 && (
        <PersonStep
          form={form}
          onChange={change}
          onScroll={onScroll}
          onPrevious={() => go(0)}
          onNext={() => go(2)}
        />
      )}
      {step === 2 && (
        <Body
          onScroll={onScroll}
          bar={
            <DoubleActionBar
              primary={
                status === "failed" && failure?.final
                  ? { label: "查看活动", onPress: onViewActivity }
                  : { label: SUBMIT[status], ...resultLook(status), onPress: submit }
              }
              secondary={{ label: "上一步", onPress: () => go(1) }}
            />
          }
        >
          <View className="gap-1">
            <Banner
              visible={status === "failed" && failure !== undefined}
              tone="error"
              title={failure?.title ?? ""}
              message={failure?.message}
              className="mb-3"
            />
            <SectionHeader title="活动" />
            <DescriptionList>
              <DescriptionItem label="名称" value={activity.title} />
              <DescriptionItem
                label="时间"
                value={`${formatDay(form.date, today)} ${activity.time}`}
              />
              <DescriptionItem label="集合" value={activity.place} />
            </DescriptionList>
          </View>
          <View className="gap-1">
            <SectionHeader
              title="参加人"
              trailing={
                <TextButton
                  label="修改"
                  tone="secondary"
                  weight="regular"
                  // 提交时不能再改
                  disabled={status === "loading"}
                  onPress={() => go(1)}
                />
              }
            />
            <DescriptionList>
              <DescriptionItem label="姓名" value={form.name} />
              <DescriptionItem label="手机号" value={formatPhone(form.phone)} />
              <DescriptionItem label="经验" value={form.experience} />
              <DescriptionItem label="紧急联系人" value={form.emergency || "没有填写"} />
            </DescriptionList>
          </View>
        </Body>
      )}
    </View>
  );
}

type Scroll = ReturnType<typeof useScrolled>["onScroll"];

/** 步骤条下面的部分：内容滚动，操作栏固定，弹出键盘时跟着上移 */
function Body({
  bar,
  onScroll,
  overlap = 0,
  children,
}: {
  bar: ReactNode;
  onScroll: Scroll;
  /** 操作栏往上叠了多少 */
  overlap?: number;
  children: ReactNode;
}) {
  const sides = useSides(16);
  return (
    <View className="flex-1">
      <ScrollView
        onScroll={onScroll}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          gap: 16,
          ...sides,
          paddingTop: 8,
          paddingBottom: 16 + overlap,
        }}
      >
        {children}
      </ScrollView>
      {bar}
    </View>
  );
}

function DateStep({
  activity,
  today,
  date,
  onChange,
  onScroll,
  onNext,
}: Pick<SignUpPageProps, "activity" | "today"> & {
  date: Date;
  onChange: (date: Date) => void;
  onScroll: Scroll;
  onNext: () => void;
}) {
  return (
    <Body
      onScroll={onScroll}
      overlap={24}
      bar={
        <InfoActionBar
          title={formatDay(date, today)}
          description={`${activity.time} 在${activity.place}集合`}
          primary={{ label: "下一步", onPress: onNext }}
          // 往上叠一截，圆角外面露出的才是内容
          className="-mt-6"
        />
      }
    >
      <View className="flex-row gap-2">
        {quickDays(today).map((day) => (
          <QuickDate
            key={day.label}
            label={day.label}
            date={`${day.date.getDate()}日`}
            selected={sameDay(day.date, date)}
            onPress={() => onChange(day.date)}
            className="flex-1"
          />
        ))}
      </View>
      <Calendar min={today} value={date} onValueChange={onChange} />
    </Body>
  );
}

function PersonStep({
  form,
  onChange,
  onScroll,
  onPrevious,
  onNext,
}: {
  form: SignUpForm;
  onChange: (patch: Partial<SignUpForm>) => void;
  onScroll: Scroll;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const [picking, setPicking] = useState(false);
  // 点过“下一步”才检查；改对一处，那一处的提示就消失
  const [checked, setChecked] = useState(false);
  const errors = check(form);
  const shown: Partial<typeof errors> = checked ? errors : {};
  const next = () => {
    // 键盘弹着时，下面几项的提示会被操作栏挡住
    Keyboard.dismiss();
    setChecked(true);
    if (Object.values(errors).every((error) => error === undefined)) onNext();
  };
  return (
    <Body
      onScroll={onScroll}
      bar={
        <DoubleActionBar
          primary={{ label: "下一步", onPress: next }}
          secondary={{ label: "上一步", onPress: onPrevious }}
        />
      }
    >
      <TextField
        label="姓名"
        requirement="必填"
        value={form.name}
        onChangeText={(name) => onChange({ name })}
        error={shown.name}
        autoComplete="name"
        placeholder="请输入姓名"
      />
      <TextField
        label="手机号"
        requirement="必填"
        helper="只用来通知集合时间变化"
        value={form.phone}
        onChangeText={(phone) => onChange({ phone })}
        error={shown.phone}
        autoComplete="tel"
        keyboardType="phone-pad"
        placeholder="请输入手机号"
      />
      <SelectField
        label="经验"
        requirement="必填"
        value={form.experience}
        error={shown.experience}
        open={picking}
        onPress={() => {
          Keyboard.dismiss();
          setPicking(true);
        }}
      />
      <TextField
        label="紧急联系人"
        requirement="选填"
        value={form.emergency}
        onChangeText={(emergency) => onChange({ emergency })}
        placeholder="姓名和手机号"
      />
      <Picker
        type="list"
        visible={picking}
        onClose={() => setPicking(false)}
        title="选择经验"
        options={EXPERIENCES}
        value={form.experience === "" ? undefined : form.experience}
        onConfirm={(experience) => onChange({ experience })}
      />
    </Body>
  );
}

/** 照设计稿“表单_离开提醒”：填过内容再点返回，先问一声 */
export function LeaveReminder({
  visible,
  onLeave,
  onStay,
}: {
  visible: boolean;
  onLeave: () => void;
  onStay: () => void;
}) {
  return (
    <Dialog
      visible={visible}
      title="离开这个页面？"
      message="已经填写的内容不会保存。"
      onRequestClose={onStay}
      actions={
        <>
          <Button variant="secondary" label="离开" onPress={onLeave} />
          {/* 主要按钮放“继续编辑”，手滑也不会丢内容 */}
          <Button label="继续编辑" onPress={onStay} />
        </>
      }
    />
  );
}
