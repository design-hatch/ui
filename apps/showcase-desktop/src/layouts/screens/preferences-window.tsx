import { useRouterState } from "@tanstack/react-router";
import { useRef } from "react";
import { usePlatform } from "@/components/ui/platform";
import { SearchField } from "@/components/ui/search-field";
import { Sidebar } from "@/components/ui/sidebar";
import { HOTKEYS, PREFERENCES } from "../../samples/chat-preferences";
import { type Appearance, setAppearance, useAppearance } from "../../theme";
import { COMMAND_IDS, commandLabel, commandOf, OTHER_KEYS } from "../commands";
import type { PreferenceValues } from "../preferences";
import { PreferencesPage } from "../preferences-page";
import { useKept } from "../use-kept";
import { InSmallWindow } from "./in-small-window";
import { needsShell } from "./in-window";
import { openSystemSettings, usePermissions } from "./permission-store";
import { preferences, usePreferences } from "./preference-store";
import { useGo } from "./use-go";
import { useOpening } from "./use-opening";

const GROUPS = [
  {
    key: "categories",
    items: PREFERENCES.map(({ key, label, icon }) => ({ key, label, icon })),
  },
];

/** 偏好设置的窗口，用示例数据 */
export function PreferencesWindow({
  category = "general",
  query: first = "",
  values: shown,
  recordFirst,
}: {
  category?: string;
  query?: string;
  /** 这一屏打开时和平时不一样的几项 */
  values?: PreferenceValues;
  recordFirst?: string;
}) {
  const go = useGo();
  const platform = usePlatform();
  const asked = useRouterState({ select: ({ location }) => location.state.preference });
  const [current, setCurrent] = useKept("category", asked ?? category);
  const [query, setQuery] = useKept("query", first);
  const [special, setSpecial] = useKept("special", shown);
  const values = usePreferences();
  const { isMissing } = usePermissions();
  const scheme = useAppearance();
  const opening = useOpening();
  const search = useRef<HTMLInputElement>(null);
  const hotkeys = Object.keys(HOTKEYS);
  return (
    <InSmallWindow
      title="偏好设置"
      actions={{
        find: () => {
          search.current?.focus();
          search.current?.select();
        },
      }}
      sidebar={
        <Sidebar
          label="设置分类"
          groups={GROUPS}
          current={query.trim() ? undefined : current}
          onSelect={(key) => {
            setQuery("");
            setCurrent(key);
          }}
          search={
            <SearchField
              ref={search}
              on="panel"
              placeholder="搜索设置"
              value={query}
              onValueChange={setQuery}
            />
          }
        />
      }
    >
      <PreferencesPage
        categories={PREFERENCES}
        current={current}
        query={query}
        values={{ ...values, scheme, ...special }}
        onChange={(key, value) => {
          if (key === "scheme") return setAppearance(value as Appearance);
          setSpecial((before) => before && { ...before, [key]: value });
          preferences.set({ ...preferences.get(), [key]: value });
        }}
        onOpen={(key) => (key === "switch-account" ? go("账号_切换账号") : needsShell())}
        onResetHotkeys={() => {
          setSpecial(undefined);
          preferences.set({ ...preferences.get(), ...HOTKEYS });
        }}
        taken={[
          ...COMMAND_IDS.filter((id) => !hotkeys.includes(id)).map((id) => ({
            label: commandLabel(id, platform),
            shortcut: commandOf(id).shortcut,
          })),
          ...OTHER_KEYS,
        ]}
        recordFirst={opening ? recordFirst : undefined}
        onAllowEverywhere={
          isMissing("accessibility") ? () => openSystemSettings("accessibility") : undefined
        }
      />
    </InSmallWindow>
  );
}
