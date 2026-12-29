import type { IconComponent } from "@/components/ui/lib";
import type { Shortcut } from "@/components/ui/shortcut";

// 偏好设置有哪些、怎么搜。不依赖界面，测试直接加载这个文件

type Base = {
  key: string;
  title: string;
  description?: string;
  /** 靠哪个开关，它关着时这一项不能改 */
  needs?: string;
};
export type Setting = Base &
  (
    | { type: "switch" }
    | { type: "select"; options: readonly { value: string; label: string }[] }
    /** 快捷键。everywhere 是应用在后台时也有效 */
    | { type: "hotkey"; everywhere?: boolean }
    /** 只看不改 */
    | { type: "value"; text: string }
    /** 点了去下一级，text 是现在的值 */
    | { type: "link"; text?: string }
  );

export type SettingSection = { title?: string; settings: readonly Setting[] };
export type PreferenceCategory = {
  key: string;
  label: string;
  icon: IconComponent;
  /** 标题后面的小字 */
  note?: string;
  sections: readonly SettingSection[];
};

/** 每一项现在的值，写它的 key。没设快捷键的是空的 */
export type PreferenceValues = Readonly<Record<string, string | boolean | undefined>>;

export type FoundCategory = { key: string; label: string; settings: readonly Setting[] };

/** 所有分类里对得上的，按分类排。标题、说明、所在的组和分类的名称都算 */
export function searchPreferences(
  categories: readonly PreferenceCategory[],
  query: string,
): FoundCategory[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return categories
    .map(({ key, label, sections }) => ({
      key,
      label,
      settings: sections.flatMap(({ title: section = "", settings }) =>
        settings.filter(({ title, description = "" }) => {
          const text = [label, section, title, description].join("\n").toLocaleLowerCase();
          return words.every((word) => text.includes(word));
        }),
      ),
    }))
    .filter(({ settings }) => settings.length > 0);
}

export type HotkeyUse = { key: string; label: string; shortcut: Shortcut | undefined };

/** 这一组键已经给了排在前面的谁。先设的有效，后面的标成冲突 */
export function takenBefore(uses: readonly HotkeyUse[], key: string): string | undefined {
  const own = uses.find((one) => one.key === key)?.shortcut;
  if (typeof own !== "string" || !own) return undefined;
  const first = uses.find(({ shortcut }) => shortcut === own);
  return first && first.key !== key ? first.label : undefined;
}
