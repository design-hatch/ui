import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FormItem, type FormItemProps } from "@/components/ui/form-item";
import {
  changeForm,
  checkForm,
  type Errors,
  leaveField,
  markUnreadable,
  type Rules,
  startForm,
  wrongKeys,
} from "./form-check.ts";

export type FormApi<Form> = {
  values: Form;
  errors: Errors<Form>;
  /** 提交没通过、还没全部改对：上方写一共几处 */
  summary: boolean;
  hideSummary: () => void;
  set: (patch: Partial<Form>) => void;
  /**
   * 检查全部，分步填写时只检查 keys 这几项。有错时停在第一处，焦点放进去，返回 false。
   * 上方的横幅在 top 里，放得下时和第一处错误一起露出来
   */
  check: (keys?: readonly (keyof Form)[], top?: HTMLElement | null) => boolean;
  focus: (key: keyof Form) => void;
  /** 换成另一份内容，错误都清掉 */
  reset: (values: Form) => void;
  /** 给 DateField 的 onInvalid 用 */
  unreadable: (key: keyof Form) => (message: string | null) => void;
  leave: (key: keyof Form) => void;
  register: (key: keyof Form) => (element: HTMLElement | null) => (() => void) | undefined;
};

/** 只拼字段时用的那一部分。字段更多的表单也能传进来 */
export type FieldsOf<Form> = Omit<FormApi<Form>, "reset">;

/** 焦点放到哪个控件上。单选放在选中的那一个，没有选中就是第一个 */
const CONTROLS =
  "input:not([type=hidden],[aria-hidden=true]):enabled, textarea:enabled, [role=combobox]:not([aria-disabled=true]), [role=radio][tabindex='0']";

/** 表单的内容和错误。怎么检查写在 form-check.ts，这里只接上界面 */
export function useForm<Form>({
  initial,
  rules,
  checked = false,
}: {
  initial: Form;
  /** 写在组件外面，按页面上的先后 */
  rules: Rules<Form>;
  /** 打开时就检查过一遍 */
  checked?: boolean;
}): FormApi<Form> {
  const [state, setState] = useState(() =>
    checked ? checkForm(startForm(initial), rules) : startForm(initial),
  );
  const boxes = useRef(new Map<keyof Form, HTMLElement>());
  const afterPress = useAfterPress();

  const focus = (key: keyof Form) => {
    const box = boxes.current.get(key);
    const control = box?.querySelector<HTMLElement>(CONTROLS);
    if (!box || !control) return;
    control.focus({ preventScroll: true });
    // 标题和错误文字一起露出来，不只露出输入框
    box.scrollIntoView({ block: "nearest" });
  };

  return {
    values: state.values,
    errors: state.errors,
    summary: state.summary,
    hideSummary: () => setState((now) => ({ ...now, summary: false })),
    set: (patch) => setState((now) => changeForm(now, rules, patch)),
    check: (keys, top) => {
      const next = checkForm(state, rules, keys);
      // 先画出错误和上方的横幅，再滚过去，位置才准
      flushSync(() => setState(next));
      const [first] = wrongKeys(next);
      if (first !== undefined) {
        top?.scrollIntoView({ block: "start" });
        focus(first);
      }
      return first === undefined;
    },
    focus,
    reset: (values) => setState(startForm(values)),
    unreadable: (key) => (message) => setState((now) => markUnreadable(now, rules, key, message)),
    leave: (key) => afterPress(() => setState((now) => leaveField(now, rules, key))),
    register: (key) => (element) => {
      if (!element) return;
      boxes.current.set(key, element);
      return () => {
        boxes.current.delete(key);
      };
    },
  };
}

/**
 * 等这一下点完再做。按下按钮时输入框就失去焦点了，这时马上写出错误，按钮会被往下推，
 * 松开时已经不在鼠标下面，这一下就白点了
 */
function useAfterPress() {
  const pressing = useRef(false);
  useEffect(() => {
    const down = () => {
      pressing.current = true;
    };
    const up = () => {
      pressing.current = false;
    };
    addEventListener("pointerdown", down, true);
    addEventListener("pointerup", up, true);
    addEventListener("pointercancel", up, true);
    return () => {
      removeEventListener("pointerdown", down, true);
      removeEventListener("pointerup", up, true);
      removeEventListener("pointercancel", up, true);
    };
  }, []);
  return (action: () => void) => {
    const later = () => setTimeout(action);
    if (!pressing.current) return void later();
    const stop = new AbortController();
    for (const name of ["pointerup", "pointercancel"])
      addEventListener(
        name,
        () => {
          stop.abort();
          later();
        },
        { signal: stop.signal },
      );
  };
}

/** 表单里的一项：错误跟着 form 走，离开时检查 */
export function Field<Form>({
  form,
  name,
  className,
  children,
  ...rest
}: Omit<FormItemProps, "error" | "name" | "children"> & {
  form: FieldsOf<Form>;
  name: keyof Form;
  children: ReactNode;
}) {
  const inside = useRef(false);
  return (
    <div
      ref={form.register(name)}
      onFocus={() => {
        inside.current = true;
      }}
      // 点开下拉和日期面板时焦点进了浮层，在 React 里还是在这一项里，不算离开
      onBlur={() => {
        inside.current = false;
        setTimeout(() => {
          if (!inside.current && document.hasFocus()) form.leave(name);
        });
      }}
      className={className}
    >
      <FormItem {...rest} error={form.errors[name]}>
        {children}
      </FormItem>
    </div>
  );
}

/** 有关联的两个短字段并排，窄了变成一列。看的是自己这一块有多宽，抽屉里也能并排 */
export const Pair = ({ children }: { children: ReactNode }) => (
  <div className="@container">
    <div className="grid items-start gap-4 @sm:grid-cols-2">{children}</div>
  </div>
);
