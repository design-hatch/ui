import { useRouterState } from "@tanstack/react-router";
import { useRef, useSyncExternalStore } from "react";
import { usePlatform } from "@/components/ui/platform";
import { SearchField } from "@/components/ui/search-field";
import { Sidebar } from "@/components/ui/sidebar";
import { HOTKEYS, PREFERENCE_VALUES, PREFERENCES } from "../../samples/chat-preferences";
import { type Appearance, setAppearance, useAppearance } from "../../theme";
import { COMMAND_IDS, commandLabel, commandOf } from "../commands";
import type { PreferenceValues } from "../preferences";
import { PreferencesPage } from "../preferences-page";
import { createStore } from "../store";
import { useKept } from "../use-kept";
import { InSmallWindow } from "./in-small-window";
import { needsShell } from "./in-window";
import { useGo } from "./use-go";
import { useOpening } from "./use-opening";

const GROUPS = [
  {
    key: "categories",
    items: PREFERENCES.map(({ key, label, icon }) => ({ key, label, icon })),
  },
];

/** 改过的留着，换一屏再回来还在；刷新以后恢复 */
const store = createStore(PREFERENCE_VALUES);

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
  const values = useSyncExternalStore(store.subscribe, store.get, store.get);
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
          store.set({ ...store.get(), [key]: value });
        }}
        onOpen={(key) => (key === "switch-account" ? go("账号_切换账号") : needsShell())}
        onResetHotkeys={() => {
          setSpecial(undefined);
          store.set({ ...store.get(), ...HOTKEYS });
        }}
        taken={COMMAND_IDS.filter((id) => !hotkeys.includes(id)).map((id) => ({
          label: commandLabel(id, platform),
          shortcut: commandOf(id).shortcut,
        }))}
        recordFirst={opening ? recordFirst : undefined}
      />
    </InSmallWindow>
  );
}
