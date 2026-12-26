// 表单怎么检查，不依赖界面，测试直接加载这个文件。界面在 use-form.tsx。
//
// 什么时候说：离开一项时检查这一项，空着又没动过的先不说；提交时检查全部。
// 写出来的错误跟着改动马上重新检查，改对了立刻消失，再写错要等离开时才说

/** 每一项的错误文字，没有错的不写 */
export type Errors<Form> = { readonly [Key in keyof Form]?: string };

/** 每一项怎么检查：没有错返回 undefined，有错写怎么改。要和别的项比时看 form。按页面上的先后写 */
export type Rules<Form> = {
  readonly [Key in keyof Form]?: (value: Form[Key], form: Form) => string | undefined;
};

export type FormState<Form> = {
  values: Form;
  /** 现在写出来的错误 */
  errors: Errors<Form>;
  /** 写得认不出来的，例如日期写成“下周”。这时值是空的，原因由输入框给 */
  unreadable: Errors<Form>;
  /** 动过的项 */
  touched: ReadonlySet<keyof Form>;
  /** 上方要不要写一共几处：提交时没通过才写，全部改对或者关掉以后就不写 */
  summary: boolean;
};

export const startForm = <Form>(values: Form): FormState<Form> => ({
  values,
  errors: {},
  unreadable: {},
  touched: new Set(),
  summary: false,
});

const isEmpty = (value: unknown) =>
  value === null ||
  value === undefined ||
  (typeof value === "string" && !value.trim()) ||
  (Array.isArray(value) && value.length === 0);

const keysOf = <Form>(rules: Rules<Form>) => Object.keys(rules) as (keyof Form)[];

const errorOf = <Form>(rules: Rules<Form>, key: keyof Form, values: Form) =>
  rules[key]?.(values[key], values);

/** 按规则的先后排好。认不出来的排在前面算，说清怎么写比说“请选择日期”有用 */
function collect<Form>(
  rules: Rules<Form>,
  unreadable: Errors<Form>,
  read: (key: keyof Form) => string | undefined,
): Errors<Form> {
  const errors: { [Key in keyof Form]?: string } = {};
  for (const key of keysOf(rules)) {
    const error = unreadable[key] ?? read(key);
    if (error) errors[key] = error;
  }
  return errors;
}

const settle = <Form>(state: FormState<Form>, errors: Errors<Form>): FormState<Form> => ({
  ...state,
  errors,
  summary: state.summary && Object.keys(errors).length > 0,
});

/** 改了几项。因为这次改动，别的填好的项变得不对，也马上说，例如开始日期改到了截止日期后面 */
export function changeForm<Form>(
  state: FormState<Form>,
  rules: Rules<Form>,
  patch: Partial<Form>,
): FormState<Form> {
  const values = { ...state.values, ...patch };
  const errors = collect(rules, state.unreadable, (key) => {
    const now = errorOf(rules, key, values);
    if (!now || state.errors[key]) return now;
    const spoiled =
      !(key in (patch as object)) && !isEmpty(values[key]) && !errorOf(rules, key, state.values);
    return spoiled ? now : undefined;
  });
  const touched = new Set([...state.touched, ...(Object.keys(patch as object) as (keyof Form)[])]);
  return settle({ ...state, values, touched }, errors);
}

/** 离开一项 */
export function leaveField<Form>(
  state: FormState<Form>,
  rules: Rules<Form>,
  key: keyof Form,
): FormState<Form> {
  if (isEmpty(state.values[key]) && !state.touched.has(key)) return state;
  return settle(
    state,
    collect(rules, state.unreadable, (other) =>
      other === key || state.errors[other] ? errorOf(rules, other, state.values) : undefined,
    ),
  );
}

/** 输入框说这一项认不出来，或者又认得出了（message 是 null） */
export function markUnreadable<Form>(
  state: FormState<Form>,
  rules: Rules<Form>,
  key: keyof Form,
  message: string | null,
): FormState<Form> {
  const unreadable = { ...state.unreadable, [key]: message ?? undefined };
  return settle(
    { ...state, unreadable },
    collect(rules, unreadable, (other) =>
      state.errors[other] ? errorOf(rules, other, state.values) : undefined,
    ),
  );
}

/** 提交前检查全部。分步填写时传 keys，只检查这一步的几项 */
export function checkForm<Form>(
  state: FormState<Form>,
  rules: Rules<Form>,
  keys?: readonly (keyof Form)[],
): FormState<Form> {
  const errors = collect(rules, state.unreadable, (key) =>
    !keys || keys.includes(key) ? errorOf(rules, key, state.values) : undefined,
  );
  return settle({ ...state, summary: true }, errors);
}

/** 出错的几项，按页面上的先后 */
export const wrongKeys = <Form>({ errors }: FormState<Form>) =>
  Object.keys(errors) as (keyof Form)[];

/** 必须填的。空格不算 */
export const need = (message: string) => (value: unknown) => (isEmpty(value) ? message : undefined);

/** 字数，和多行文本右下角的计数算法一样：表情算一个，不算两个 */
export const atMost = (value: string, max: number, name: string) =>
  Array.from(value).length > max ? `${name}最多 ${max} 个字` : undefined;
