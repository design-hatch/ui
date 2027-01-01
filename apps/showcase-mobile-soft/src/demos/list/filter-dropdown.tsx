import { useState } from "react";
import { View } from "react-native";
import { Chip } from "@ui/mobile-soft/chip";
import { FilterDropdown } from "@ui/mobile-soft/filter-dropdown";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { OptionRow } from "@ui/mobile-soft/option-row";
import { Button } from "@ui/mobile-soft/button";
import { CheckIcon } from "@ui/mobile-soft/icons";
import { InPage } from "../../pane";
import { ChipGroup } from "../../components/chip-group";
import { Section } from "../../section";

const SORTS = ["综合排序", "最新", "最早"];
const GROUPS = [
  { title: "条件一", options: ["选项一", "选项二", "选项三", "选项四", "长一些的选项五"] },
  { title: "条件二", options: ["选项六", "选项七"] },
];

/** 选中那一行后面的勾 */
function Check() {
  const color = useColor("brand-text");
  return <CheckIcon size={20} color={color} />;
}

export function FilterDropdownDemo() {
  const [open, setOpen] = useState<"sort" | "more" | null>(null);
  const [sort, setSort] = useState("综合排序");
  const [chosen, setChosen] = useState<string[]>([]);
  // 多选点了按钮才生效，中途收起就不算
  const [draft, setDraft] = useState(chosen);

  const toggle = (name: "sort" | "more") => {
    setDraft(chosen);
    setOpen(open === name ? null : name);
  };
  return (
    <Section title="下拉筛选">
      <InPage>
        <View className="-mx-4 h-[480px] overflow-hidden border-y border-soft-border-default">
          <View
            className={cx(
              "z-10 flex-row gap-2 px-4 py-3 transition-colors duration-200",
              open ? "bg-soft-bg-raised" : "bg-soft-bg-page",
            )}
          >
            <Chip
              label={sort}
              selected={sort !== SORTS[0]}
              expanded={open === "sort"}
              sunken={open !== null}
              onPress={() => toggle("sort")}
            />
            <Chip
              label={chosen.length > 0 ? `更多 · ${chosen.length}` : "更多"}
              selected={chosen.length > 0}
              expanded={open === "more"}
              sunken={open !== null}
              onPress={() => toggle("more")}
            />
          </View>
          <View className="flex-1">
            <View collapsable={false} className="p-4">
              <ListGroup>
                {["标题一", "标题二", "标题三"].map((title) => (
                  <ListItem key={title} title={title} onPress={() => {}} />
                ))}
              </ListGroup>
            </View>
            <FilterDropdown
              visible={open !== null}
              onClose={() => setOpen(null)}
              // 要选好几样的，点了按钮才生效：按钮放在 footer
              footer={
                open === "more" && (
                  <>
                    <Button
                      variant="secondary"
                      label="重置"
                      onPress={() => setDraft([])}
                      className="min-w-22"
                    />
                    <Button
                      label="查看结果"
                      onPress={() => {
                        setChosen(draft);
                        setOpen(null);
                      }}
                      className="flex-1"
                    />
                  </>
                )
              }
            >
              {open === "more" ? (
                <View className="gap-5 pt-1">
                  {GROUPS.map(({ title, options }) => (
                    <ChipGroup key={title} title={title}>
                      {options.map((option) => (
                        <Chip
                          key={option}
                          label={option}
                          selected={draft.includes(option)}
                          onPress={() =>
                            setDraft(
                              draft.includes(option)
                                ? draft.filter((other) => other !== option)
                                : [...draft, option],
                            )
                          }
                        />
                      ))}
                    </ChipGroup>
                  ))}
                </View>
              ) : (
                // 几行里选一行的，点了就生效
                [...SORTS, "不可选"].map((option) => (
                  <OptionRow
                    key={option}
                    selected={sort === option}
                    disabled={option === "不可选"}
                    trailing={sort === option && <Check />}
                    onPress={() => {
                      setSort(option);
                      setOpen(null);
                    }}
                  >
                    {option}
                  </OptionRow>
                ))
              )}
            </FilterDropdown>
          </View>
        </View>
      </InPage>
    </Section>
  );
}
