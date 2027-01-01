"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Kbd } from "../basic/kbd.tsx";
import { KeyCap } from "../parts/key-cap.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import { ClearButton } from "../parts/clear-button.tsx";
import { type FieldPartClassNames, FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox } from "../parts/field-box.ts";
import { FieldProxy } from "../parts/field-proxy.tsx";
import { hasModifier, isUsableKey, reservedFor, standsAlone } from "../parts/hotkey-rules.ts";
import { useAfterPress } from "../parts/use-after-press.ts";
import { type Platform, usePlatform } from "../common/platform.tsx";
import { ariaShortcut, type Shortcut, shortcutText } from "../common/shortcut.ts";
import {
  readKeys,
  sameShortcut,
  shortcutKeys,
  shortcutOn,
  writeShortcut,
} from "../parts/shortcut-keys.ts";

/** 已经占用快捷键的一条命令 */
export type TakenShortcut = {
  /** 命令的名称，写进“已被‘快速输入’使用” */
  label: string;
  shortcut: Shortcut | undefined;
};

export type HotkeyFieldProps = FieldTexts & {
  /** 写成 mod+shift+k，没有设置时是 undefined */
  value: Shortcut | undefined;
  /** 录到能用的组合才会调，清除时是 undefined */
  onValueChange: (value: string | undefined) => void;
  /**
   * 别的命令用着的快捷键，菜单里的也要写，不包括自己。录到重复的会写明被谁占用，
   * 不调 onValueChange，原来的继续有效
   */
  taken?: readonly TakenShortcut[];
  /** 应用在后台时也有效的全局快捷键 */
  everywhere?: boolean;
  /** 单个字母也能录，例如画布的 V、R */
  allowPlain?: boolean;
  /**
   * 开始和结束录入时调。外壳要跟着暂停菜单和全局快捷键，不然 ⌘N 这类录不进来：
   * Electron 用 setIgnoreMenuShortcuts，Tauri 把菜单项的快捷键先去掉
   */
  onRecordingChange?: (recording: boolean) => void;
  /** 没有设置时 */
  placeholder?: string;
  /** 正在录、还没按键时；已经按着几个修饰键时 */
  recordingText?: string;
  heldText?: string;
  /** 正在录时，最右边的小字 */
  cancelText?: string;
  /** 放在 <form> 里提交时的名字 */
  name?: string;
  disabled?: boolean;
  classNames?: FieldPartClassNames & {
    /** 有底色和描边的那个框 */
    box?: string;
  };
};

type Keys = ReturnType<typeof readKeys>;
const NOTHING: Keys = { mod: false, ctrl: false, alt: false, shift: false, key: "" };

/** 念给读屏听的，⇧⌘K 这样的符号念不出来 */
const spoken = (shortcut: Shortcut | undefined, platform: Platform) =>
  ariaShortcut(shortcut, platform)
    ?.replace("Meta", "Command")
    .replace("Alt", platform === "mac" ? "Option" : "Alt");

/** 这次按键为什么不能用。能用时是 undefined */
function refusal(
  event: KeyboardEvent,
  keys: Keys,
  platform: Platform,
  allowPlain: boolean,
): string | undefined {
  const mac = platform === "mac";
  if (!mac && event.metaKey) return "带 Windows 键的组合归系统使用";
  if (!mac && event.getModifierState("AltGraph")) return "右边的 Alt 用来打字，换成左边的 Alt";
  if (!isUsableKey(keys.key)) return "这个键不能用作快捷键";
  if (hasModifier(keys) || standsAlone(keys.key, allowPlain)) return undefined;
  return `${shortcutText(writeShortcut(keys), platform)} 要和 ${mac ? "⌘、⌃ 或 ⌥" : "Ctrl 或 Alt"} 一起按`;
}

/**
 * 快捷键录入 HotkeyField：点按、回车或空格开始录，按下第一个普通键就定下来。
 * Esc 取消，Delete 清除，点别处或切到别的窗口也算取消。
 * macOS 的 ⌘空格、⌘Tab 这类由系统先截走，按了没有反应
 */
export function HotkeyField({
  value,
  onValueChange,
  taken = [],
  everywhere = false,
  allowPlain = false,
  onRecordingChange,
  placeholder = "点按后按下快捷键",
  recordingText = "请按下快捷键…",
  heldText = "请继续按键…",
  cancelText = "Esc 取消",
  name,
  disabled = false,
  error,
  ...texts
}: HotkeyFieldProps) {
  const platform = usePlatform();
  const button = useRef<HTMLButtonElement>(null);
  const contentId = useId();
  /** 正在录：按着哪些键，刚才那一下为什么不能用。没在录时是 null */
  const [record, setRecord] = useState<{ held: Keys; problem?: string } | null>(null);
  /** 这个平台上的写法。value 写成对象时每次重画都是新的，要比里面的字 */
  const own = shortcutOn(value, platform);
  /** 录到了但是用不了的组合。of 是当时的值，外面换了值就不再显示它 */
  const [refused, setRefused] = useState<{ shortcut: string; of: string | undefined } | null>(null);
  const afterPress = useAfterPress();
  const [result, setResult] = useState("");
  // 录到一半被禁用就不录了，恢复以后也不接着录
  if (disabled && record !== null) setRecord(null);
  const recording = record !== null && !disabled;

  const clashOf = (shortcut: string) => {
    const use = reservedFor(shortcut, platform, everywhere);
    if (use) return `系统用它来${use}，换一个组合`;
    const owner = taken.find(
      (one) => one.shortcut && sameShortcut(one.shortcut, shortcut, platform),
    );
    return owner && `已被“${owner.label}”使用`;
  };
  // 占着它的命令换了别的键以后就不冲突了，这时退回原来的，不会看着像是设好了
  const clash = refused && refused.of === own ? clashOf(refused.shortcut) : undefined;
  // 不冲突了就忘掉，免得以后又冒出来
  if (refused && !clash) setRefused(null);
  const shown = clash ? refused?.shortcut : value;
  const filled = shortcutKeys(shown, platform).length > 0;

  const onKey = (event: KeyboardEvent) => {
    const keys = readKeys(event, platform);
    const plain = !hasModifier(keys);
    // 结束录入，焦点照常去下一个
    if (plain && keys.key === "tab" && event.type === "keydown") return setRecord(null);
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.isComposing || event.keyCode === 229) return;
    if (event.type === "keyup" || keys.key === "") {
      // 每次从事件里读，不自己记按下和松开：macOS 上按着 ⌘ 时别的键收不到 keyup
      return setRecord((last) => last && { ...last, held: { ...keys, key: "" } });
    }
    // 开始录的那个回车还按着
    if (event.repeat) return;
    if (plain && keys.key === "esc") return setRecord(null);
    if (plain && (keys.key === "delete" || keys.key === "backspace")) return clear();
    const problem = refusal(event, keys, platform, allowPlain);
    if (problem) return setRecord({ held: { ...keys, key: "" }, problem });
    const shortcut = writeShortcut(keys);
    setRecord(null);
    if (clashOf(shortcut)) return setRefused({ shortcut, of: own });
    setRefused(null);
    setResult(`已设为 ${spoken(shortcut, platform)}`);
    if (!value || !sameShortcut(value, shortcut, platform)) onValueChange(shortcut);
  };
  const clear = () => {
    setRecord(null);
    setRefused(null);
    // 用不了的那个本来就没生效，去掉它就回到原来的
    if (clash) return;
    setResult("已清除");
    if (value !== undefined) onValueChange(undefined);
  };

  const latest = useRef({ onKey, onRecordingChange });
  useEffect(() => {
    latest.current = { onKey, onRecordingChange };
  });
  useEffect(() => {
    if (!recording) return;
    const listen = (event: KeyboardEvent) => latest.current.onKey(event);
    const cancel = () => setRecord(null);
    // 在最外面先接住，录的时候别的快捷键、对话框的 Esc 都收不到
    window.addEventListener("keydown", listen, true);
    window.addEventListener("keyup", listen, true);
    window.addEventListener("blur", cancel);
    latest.current.onRecordingChange?.(true);
    return () => {
      window.removeEventListener("keydown", listen, true);
      window.removeEventListener("keyup", listen, true);
      window.removeEventListener("blur", cancel);
      latest.current.onRecordingChange?.(false);
    };
  }, [recording]);

  const held = recording ? heldKeys(record.held, platform) : [];
  const problem = recording ? record.problem : (clash ?? error);
  return (
    <FieldFrame {...texts} disabled={disabled} error={problem}>
      <FieldProxy
        value={own ?? ""}
        name={name}
        required={texts.required}
        disabled={disabled}
        onFocus={() => button.current?.focus()}
      >
        {(names) => (
          <div
            // 去做别的事了，没生效的组合就不留着。切到别的应用再回来还在
            onBlur={({ currentTarget, relatedTarget }) => {
              if (!document.hasFocus() || currentTarget.contains(relatedTarget)) return;
              afterPress(() => setRefused(null));
            }}
            className={mergeClasses(
              fieldBox({
                size: "md",
                error: Boolean(problem),
                disabled,
                active: recording,
              }),
              "pr-1 pl-0",
              "has-[[data-record]:focus-visible]:outline-2 has-[[data-record]:focus-visible]:-outline-offset-2 has-[[data-record]:focus-visible]:outline-ui-border-focus",
              texts.classNames?.box,
            )}
          >
            <button
              ref={button}
              type="button"
              data-record=""
              disabled={disabled}
              aria-labelledby={`${names["aria-labelledby"] ?? ""} ${contentId}`.trim()}
              aria-describedby={names["aria-describedby"]}
              onClick={() => {
                // WebKit 点按钮不给焦点，没有焦点就不知道什么时候点了别处
                button.current?.focus();
                setResult("");
                setRecord((last) => last ?? { held: NOTHING });
              }}
              onBlur={() => setRecord(null)}
              className="flex min-w-0 flex-1 cursor-default items-center gap-1 self-stretch overflow-hidden py-1.5 pl-3 text-left outline-none"
            >
              <span id={contentId} className="flex min-w-0 flex-1 items-center gap-1">
                {recording ? (
                  <>
                    {held.map((key) => (
                      <KeyCap key={key}>{key}</KeyCap>
                    ))}
                    <span className="min-w-0 truncate text-ui-text-tertiary">
                      {held.length > 0 ? heldText : recordingText}
                    </span>
                  </>
                ) : filled && shown ? (
                  <>
                    <span
                      aria-hidden
                      className={cx(
                        "flex min-w-0",
                        disabled ? "opacity-50" : "in-[fieldset:disabled]:opacity-50",
                      )}
                    >
                      <Kbd shortcut={shown} className="max-w-full flex-wrap" />
                    </span>
                    <span className="sr-only">{spoken(shown, platform)}</span>
                  </>
                ) : (
                  <span
                    className={cx(
                      "min-w-0 truncate",
                      disabled
                        ? "text-ui-text-disabled"
                        : "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
                    )}
                  >
                    {placeholder}
                  </span>
                )}
              </span>
              {recording && (
                <span className="shrink-0 pr-2 text-ui-xs text-ui-text-tertiary">{cancelText}</span>
              )}
            </button>
            {!recording && filled && !disabled && (
              <ClearButton
                label={clash ? "放弃这个组合" : "清除"}
                onClear={() => {
                  clear();
                  button.current?.focus();
                }}
                className="in-[fieldset:disabled]:hidden"
              />
            )}
            <span role="status" className="sr-only">
              {recording ? "正在录入，按下新的快捷键" : result}
            </span>
          </div>
        )}
      </FieldProxy>
    </FieldFrame>
  );
}

/** 只按着修饰键时要显示的键。补一个字母才算完整的写法，显示时再去掉 */
const heldKeys = (held: Keys, platform: Platform) =>
  shortcutKeys(writeShortcut({ ...held, key: "x" }), platform).slice(0, -1);
