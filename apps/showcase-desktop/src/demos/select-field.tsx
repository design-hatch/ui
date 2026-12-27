import { Monitor, Moon, Sun, Type } from "lucide-react";
import { useState } from "react";
import type { Option, OptionGroup } from "@/components/ui/option-panel";
import { SelectField } from "@/components/ui/select-field";
import { Row } from "../row";

const SELECT_THEMES: readonly Option[] = [
  { value: "system", label: "跟随系统", icon: Monitor, keywords: "gsxt gensuixitong" },
  { value: "light", label: "浅色", icon: Sun, keywords: "qs qianse" },
  { value: "dark", label: "深色", icon: Moon, keywords: "ss shense" },
  { value: "contrast", label: "高对比度", detail: "这台电脑不支持", disabled: true },
];
const SELECT_LANGUAGES: readonly OptionGroup[] = [
  {
    label: "最近使用",
    options: [
      { value: "zh-CN", label: "简体中文", keywords: "jtzw" },
      { value: "en", label: "English" },
    ],
  },
  {
    label: "全部语言",
    options: [
      { value: "zh-TW", label: "繁體中文", keywords: "ftzw" },
      { value: "ja", label: "日本語", keywords: "ry" },
      { value: "ko", label: "한국어" },
      { value: "fr", label: "Français" },
      { value: "de", label: "Deutsch" },
      { value: "es", label: "Español" },
      { value: "pt", label: "Português" },
      { value: "ru", label: "Русский" },
    ],
  },
];
const SELECT_SIZES = [12, 14, 16, 18, 24].map((size) => ({
  value: String(size),
  label: `${size}`,
}));
const SELECT_TEXT = { label: "外观", description: "立即生效", options: SELECT_THEMES };

export function SelectFieldDemo() {
  const [theme, setTheme] = useState<string>("system");
  const [language, setLanguage] = useState<string | null>(null);
  const [sent, setSent] = useState("还没提交");
  return (
    <>
      <Row label="各种状态">
        <div className="grid w-full max-w-200 grid-cols-3 gap-6 rounded-ui-xl bg-ui-bg-surface p-6">
          <SelectField {...SELECT_TEXT} />
          <SelectField {...SELECT_TEXT} defaultValue="system" />
          <SelectField {...SELECT_TEXT} required error="请选择一项" />
          <SelectField {...SELECT_TEXT} defaultValue="system" disabled />
          <fieldset disabled>
            <SelectField {...SELECT_TEXT} defaultValue="system" description="整组禁用" />
          </fieldset>
          <SelectField label="一项都没有" options={[]} />
        </div>
      </Row>
      <Row label="能操作的">
        <form
          className="grid w-full max-w-200 grid-cols-3 gap-6 rounded-ui-xl bg-ui-bg-surface p-6"
          onSubmit={(event) => {
            event.preventDefault();
            setSent(new URLSearchParams([...new FormData(event.currentTarget)] as string[][]) + "");
          }}
        >
          <SelectField
            label="外观"
            description={`现在是 ${theme}`}
            options={SELECT_THEMES}
            value={theme}
            onValueChange={setTheme}
          />
          <SelectField
            label="语言"
            description="选项很多时在面板里滚动"
            options={SELECT_LANGUAGES}
            value={language}
            onValueChange={setLanguage}
            error={language === "ru" ? "这种语言还没有翻译完" : undefined}
            name="language"
          />
          <SelectField
            label="字体"
            description="选中的字体已经不在这台电脑上"
            icon={Type}
            options={[
              { value: "sans", label: "默认字体" },
              { value: "serif", label: "衬线字体" },
            ]}
            defaultValue="gone"
            missingLabel="已卸载的字体"
            name="font"
          />
          <div className="col-span-full flex items-center gap-3 text-ui-sm text-ui-text-secondary">
            <button type="submit" className="rounded-ui-md bg-ui-bg-sunken px-3 py-1.5">
              提交
            </button>
            <button type="reset" className="rounded-ui-md bg-ui-bg-sunken px-3 py-1.5">
              重置
            </button>
            {sent}
          </div>
        </form>
      </Row>
      <Row label="窗口底色上">
        <SelectField
          label="字号"
          labelHidden
          on="page"
          options={SELECT_SIZES}
          defaultValue="14"
          className="w-28"
        />
        <SelectField
          label="对齐"
          labelHidden
          on="page"
          placeholder="多个值"
          options={SELECT_SIZES}
          className="w-28"
        />
      </Row>
    </>
  );
}
