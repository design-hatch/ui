import { RotateCcw } from "lucide-react";
import { Fragment, type ReactNode, useEffect, useRef } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { confirm } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { HotkeyField, type TakenShortcut } from "@/components/ui/hotkey-field";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { SelectField } from "@/components/ui/select-field";
import { SettingGroup, SettingRow } from "@/components/ui/setting-row";
import { Switch } from "@/components/ui/switch";
import { Toolbar } from "@/components/ui/toolbar";
import { ContentColumn } from "./content-column";
import {
  type HotkeyUse,
  type PreferenceCategory,
  type PreferenceValues,
  searchPreferences,
  type Setting,
  takenBefore,
} from "./preferences";

export type PreferencesPageProps = {
  categories: readonly PreferenceCategory[];
  /** 现在看哪一类，写它的 key */
  current: string;
  /** 搜索框里写的。写了就列出所有分类里对得上的 */
  query?: string;
  values: PreferenceValues;
  /** 改一项，马上生效 */
  onChange: (key: string, value: string | boolean | undefined) => void;
  /** 点了去下一级的那几项 */
  onOpen: (key: string) => void;
  /** 快捷键全部恢复默认 */
  onResetHotkeys: () => void;
  /** 应用里别的命令用着的快捷键 */
  taken?: readonly TakenShortcut[];
  /** 开始和结束录快捷键，外壳跟着暂停全局快捷键 */
  onRecordingChange?: (recording: boolean) => void;
  /** 一打开就开始录哪一项 */
  recordFirst?: string;
  /** 系统没让应用在后台收快捷键时传：全局的那几条上面提示一次，点“去设置”时调用 */
  onAllowEverywhere?: () => void;
};

/** 偏好设置右边的内容：每组一张卡片，改了立即生效，没有“保存” */
export function PreferencesPage({
  categories,
  current,
  query = "",
  values,
  onChange,
  onOpen,
  onResetHotkeys,
  taken = [],
  onRecordingChange,
  recordFirst,
  onAllowEverywhere,
}: PreferencesPageProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (recordFirst)
      box.current
        ?.querySelector<HTMLElement>(`[data-setting="${CSS.escape(recordFirst)}"] button`)
        ?.click();
  }, []);

  const word = query.trim();
  const category = categories.find(({ key }) => key === current) ?? categories[0];
  const found = searchPreferences(categories, word);
  const hotkeys: HotkeyUse[] = categories.flatMap(({ sections }) =>
    sections.flatMap(({ settings }) =>
      settings.flatMap(({ key, title, type }) =>
        type === "hotkey"
          ? [{ key, label: title, shortcut: values[key] as string | undefined }]
          : [],
      ),
    ),
  );

  const row = (setting: Setting) => {
    const { key, title, description, needs } = setting;
    const off = needs !== undefined && !values[needs];
    const master = off && titleOf(categories, needs);
    const base = {
      title,
      description,
      disabled: off,
      reason: master ? `先打开“${master}”` : undefined,
    };
    if (setting.type === "value") return <SettingRow key={key} {...base} value={setting.text} />;
    if (setting.type === "link")
      return <SettingRow key={key} {...base} value={setting.text} onClick={() => onOpen(key)} />;
    if (setting.type === "switch")
      return (
        <SettingRow key={key} {...base}>
          {(control) => (
            <Switch
              {...control}
              checked={values[key] === true}
              onCheckedChange={(on) => onChange(key, on)}
            />
          )}
        </SettingRow>
      );
    if (setting.type === "select")
      return (
        <SettingRow key={key} {...base}>
          <SelectField
            label={title}
            labelHidden
            options={setting.options}
            value={(values[key] as string | undefined) ?? null}
            onValueChange={(value) => onChange(key, value)}
            disabled={off}
            className="w-40"
          />
        </SettingRow>
      );
    const used = takenBefore(hotkeys, key);
    return (
      <div key={key} data-setting={key} className="contents">
        <SettingRow {...base}>
          <HotkeyField
            label={title}
            labelHidden
            value={values[key] as string | undefined}
            onValueChange={(value) => onChange(key, value)}
            everywhere={setting.everywhere}
            taken={[...hotkeys.filter((one) => one.key !== key), ...taken]}
            error={used && `已被“${used}”使用`}
            onRecordingChange={onRecordingChange}
            className="w-50"
          />
        </SettingRow>
      </div>
    );
  };

  const groups: ReactNode = word
    ? found.map(({ key, label, settings }) => (
        <SettingGroup key={key} title={label}>
          {settings.map(row)}
        </SettingGroup>
      ))
    : category?.sections.map(({ title, settings }, index) => (
        // 一个分类里的几组不会变
        <Fragment key={index}>
          {onAllowEverywhere && settings.some((one) => one.type === "hotkey" && one.everywhere) && (
            <Banner
              tone="warning"
              title="没有打开辅助功能，在其他应用里按不出来"
              action={
                <Button variant="ghost" size="sm" onClick={onAllowEverywhere}>
                  去设置
                </Button>
              }
            />
          )}
          <SettingGroup title={title}>{settings.map(row)}</SettingGroup>
        </Fragment>
      ));

  const resettable =
    !word &&
    category?.sections.some(({ settings }) => settings.some(({ type }) => type === "hotkey"));
  const reset = () =>
    void confirm({
      title: "全部恢复默认？",
      description: "你改过的快捷键会换回原来的。",
      primary: { label: "恢复默认", onClick: onResetHotkeys },
    });

  return (
    <ContentColumn
      plain
      toolbar={
        <Toolbar
          title={word ? `搜索“${word}”` : category?.label}
          count={
            word
              ? `${found.reduce((sum, { settings }) => sum + settings.length, 0)} 项`
              : category?.note
          }
          action={
            resettable && (
              <Button variant="elevated" size="lg" icon={RotateCcw} onClick={reset}>
                全部恢复默认
              </Button>
            )
          }
        />
      }
    >
      {word && found.length === 0 ? (
        <div className="flex flex-1 items-center">
          <EmptyState
            type="no-result"
            announce
            title={`没有找到“${word}”`}
            description="换个词试试，例如“通知”“语言”。"
          />
        </div>
      ) : (
        // 往外让出 12，卡片的影子不会被裁掉
        <ScrollArea
          key={word ? "search" : category?.key}
          label={word ? "找到的设置" : category?.label}
          className="-m-3 min-h-0 flex-1"
        >
          <div ref={box} className="flex flex-col gap-5 p-3">
            {groups}
          </div>
        </ScrollArea>
      )}
    </ContentColumn>
  );
}

const titleOf = (categories: readonly PreferenceCategory[], key: string) =>
  categories
    .flatMap(({ sections }) => sections.flatMap(({ settings }) => settings))
    .find((one) => one.key === key)?.title;
