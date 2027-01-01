"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import { isComposing } from "@ui/base-web/composing";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cx, mergeClasses, noDrag } from "./lib.ts";
import { nameProblem, splitName } from "./file-name.ts";
import { floatingLayer, floatingShadow } from "../parts/floating.ts";
import { usePlatform, usePopupContainer } from "./platform.tsx";
import { Spinner } from "../feedback/spinner.tsx";
import { StatusIcon } from "../feedback/status-icon.tsx";

/** 返回一句话是没改成的原因，改成了就不返回 */
export type Renamed = string | void;

export type RenameFieldProps = {
  /** 现在的名称，带后缀。框里只放前半段，保存时把后缀接回去 */
  name: string;
  /** 文件夹没有后缀，整个名称都能改 */
  folder?: boolean;
  /** 不是文件名，例如会话标题：整个都能改，也不查系统不让用的字符 */
  plain?: boolean;
  /** 名称真的变了才叫。没改成的框留着，返回 Promise 的先转圈 */
  onSave: (name: string) => Renamed | Promise<Renamed>;
  /** 改好了，或者取消了 */
  onClose: () => void;
  /** 宫格里名称是居中的 */
  center?: boolean;
  className?: string;
};

/** 从菜单里点“重命名”时，菜单收起会把焦点放回列表。这么久以内不是人自己离开的，要回来，单位毫秒 */
const SETTLE = 500;

/**
 * 改名框：放在名称原来的位置，字不会动。回车、点别处保存，Esc 取消，没改就直接退出。
 * 名称不能用时描边变红，下面写原因，留着接着改。切到别的应用不算点别处
 */
export function RenameField({
  name,
  folder = false,
  plain = false,
  onSave,
  onClose,
  center = false,
  className,
}: RenameFieldProps) {
  const platform = usePlatform();
  const container = usePopupContainer();
  const { stem, extension } = splitName(name, folder || plain);
  const [draft, setDraft] = useState(stem);
  const [problem, setProblem] = useState<string>();
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const reason = useId();
  /** 正在存。回车以后马上又点了别处，只存一次 */
  const busy = useRef(false);
  /** 刚出现，人还没有按过 Tab、点过别处 */
  const settling = useRef(true);
  const alive = useRef(true);

  useLayoutEffect(() => {
    alive.current = true;
    input.current?.focus({ preventScroll: true });
    input.current?.select();
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    const done = () => {
      settling.current = false;
    };
    const byKey = (event: KeyboardEvent) => event.key === "Tab" && done();
    settling.current = true;
    const timer = setTimeout(done, SETTLE);
    addEventListener("pointerdown", done, { capture: true });
    addEventListener("keydown", byKey, { capture: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("pointerdown", done, { capture: true });
      removeEventListener("keydown", byKey, { capture: true });
    };
  }, []);

  /** 有没有真的停在框里。切到别的应用时还算 */
  const focused = () => document.activeElement === input.current;
  const comeBack = () =>
    // 焦点还在往外走，等它走完
    setTimeout(() => {
      if (alive.current && !focused()) input.current?.focus({ preventScroll: true });
    });

  const save = (leaving: boolean) => {
    if (busy.current) return;
    const typed = draft.trim();
    const next = typed + extension;
    if (next === name || (leaving && typed === "")) return onClose();
    const finish = (failed: Renamed) => {
      busy.current = false;
      // 框已经不在了，例如去了别的页面：改成了的也要说一声，不然回来时又是改名框
      if (!alive.current) return failed ? undefined : onClose();
      setSaving(false);
      if (!failed) return onClose();
      setProblem(failed);
      // 写着原因的框要接着改。人已经去别处打字了的，不拉回来
      if (leaving && document.activeElement === document.body) comeBack();
    };
    const wrong = nameProblem(typed === "" ? "" : next, platform, plain);
    if (wrong) {
      setProblem(wrong);
      if (leaving) comeBack();
      return;
    }
    const broke = (error: unknown) => {
      // 照样当成程序出错上报，只是不让框停在转圈
      reportError(error);
      finish("没有改成，请再试一次");
    };
    busy.current = true;
    let result: ReturnType<typeof onSave>;
    try {
      result = onSave(next);
    } catch (error) {
      return broke(error);
    }
    if (!(result instanceof Promise)) return finish(result);
    setSaving(true);
    result.then(finish, broke);
  };

  return (
    <span
      className={mergeClasses(
        "relative block min-w-0 flex-1 text-ui-sm font-ui-regular",
        center ? "h-6 w-full" : "h-[1lh]",
        className,
      )}
    >
      <input
        ref={input}
        aria-label="名称"
        aria-invalid={problem !== undefined || undefined}
        aria-describedby={problem === undefined ? undefined : reason}
        aria-busy={saving || undefined}
        autoComplete="off"
        spellCheck={false}
        readOnly={saving}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setProblem(undefined);
        }}
        onKeyDown={(event) => {
          if (isComposing(event)) return;
          if (event.key === "Enter") {
            event.preventDefault();
            save(false);
          } else if (event.key === "Escape") {
            // 只退出改名，外面的对话框、批量操作条不跟着关
            event.stopPropagation();
            event.preventDefault();
            if (!busy.current) onClose();
          }
        }}
        onBlur={() => {
          if (focused()) return;
          if (settling.current) comeBack();
          else save(true);
        }}
        // 里面点右键是系统的剪切、粘贴，不是这一行的菜单
        onContextMenu={(event) => event.stopPropagation()}
        className={cx(
          "absolute top-[calc(50%---spacing(3))] h-6 rounded-ui-sm border-2 bg-ui-bg-surface text-ui-text-primary outline-none",
          problem === undefined ? "border-ui-border-focus" : "border-ui-error-text",
          center
            ? "left-0 w-full px-1.5 text-center"
            : "-left-1 w-[calc(100%+--spacing(2))] px-0.5",
          saving && "pr-6",
        )}
      />
      {saving && (
        <Spinner
          size={16}
          tone="neutral"
          className={cx("absolute top-[calc(50%---spacing(2))]", center ? "right-1" : "right-0")}
        />
      )}
      {/* 一改就整个拿掉，不留着淡出，不然会剩一个空的框 */}
      {problem !== undefined && (
        <Tooltip.Root open>
          <Tooltip.Portal container={container}>
            <Tooltip.Positioner
              anchor={input}
              side="bottom"
              align={center ? "center" : "start"}
              sideOffset={4}
              collisionPadding={8}
              className={cx(floatingLayer, "pointer-events-none data-anchor-hidden:hidden")}
            >
              <Tooltip.Popup
                id={reason}
                role="alert"
                className={cx(
                  "flex max-w-80 items-center gap-1 rounded-ui-md bg-ui-bg-raised px-2 py-1.5 text-ui-xs text-ui-error-text",
                  floatingShadow,
                  noDrag,
                )}
              >
                <StatusIcon tone="error" size={16} />
                {problem}
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      )}
    </span>
  );
}
