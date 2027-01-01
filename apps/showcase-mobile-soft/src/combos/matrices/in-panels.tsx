import { useState } from "react";
import { View } from "react-native";
import { BottomSheet } from "@ui/mobile-soft/bottom-sheet";
import { Button } from "@ui/mobile-soft/button";
import { Chip } from "@ui/mobile-soft/chip";
import { DescriptionItem, DescriptionList } from "@ui/mobile-soft/description-list";
import { Dialog } from "@ui/mobile-soft/dialog";
import { Drawer } from "@ui/mobile-soft/drawer";
import { FilterDropdown } from "@ui/mobile-soft/filter-dropdown";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Popup } from "@ui/mobile-soft/popup";
import { SearchField } from "@ui/mobile-soft/search-field";
import { SelectField } from "@ui/mobile-soft/select-field";
import { Text } from "@ui/mobile-soft/text";
import { TextField } from "@ui/mobile-soft/text-field";
import { InPage } from "../../pane";
import { Section } from "../../section";
import { Case } from "../matrix";

const nothing = () => {};

/** 每种面板里都放这一批：输入框、搜索框、选择框、筛选标签、列表分组、描述列表 */
function Content() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState(true);
  return (
    <View className="gap-3">
      <TextField label="文本框" value={text} onChangeText={setText} />
      <SearchField placeholder="搜索框" value={query} onChangeText={setQuery} cancelable={false} />
      <SelectField label="选择框" value="" placeholder="请选择" onPress={nothing} />
      <View className="flex-row flex-wrap gap-2">
        <Chip label="选中的" selected={chip} onPress={() => setChip(!chip)} />
        <Chip label="没选的" onPress={nothing} />
      </View>
      <ListGroup>
        <ListItem title="列表分组" value="第一行" onPress={nothing} />
        <ListItem title="第二行" onPress={nothing} />
      </ListGroup>
      <DescriptionList>
        <DescriptionItem label="描述列表" value="内容" />
      </DescriptionList>
    </View>
  );
}

type Panel = "sheet" | "dialog" | "popup" | "drawer";

const PANELS: [Panel, string][] = [
  ["sheet", "底部弹层"],
  ["dialog", "对话框"],
  ["popup", "弹出面板"],
  ["drawer", "侧边抽屉"],
];

/**
 * 同一批内容放进每一种白色的面板：都自己换成凹陷底色，不用一处处传。
 * 面板是白的这件事由面板告诉里面，应用自己用 Sheet、Popup 拼的弹窗也一样
 */
export function InPanelsMatrix() {
  const [open, setOpen] = useState<Panel | null>(null);
  const [dropped, setDropped] = useState(true);
  const close = () => setOpen(null);
  const done = <Button label="完成" className="flex-1" onPress={close} />;
  return (
    <Section title="弹层 × 内容">
      <View className="flex-row flex-wrap gap-2">
        {PANELS.map(([panel, label]) => (
          <Button key={panel} variant="elevated" label={label} onPress={() => setOpen(panel)} />
        ))}
      </View>
      <Case label="下拉筛选的面板">
        <InPage>
          <View className="-mx-4 h-[560px] overflow-hidden border-y border-soft-border-default">
            <View className="z-10 flex-row gap-2 bg-soft-bg-raised px-4 py-3">
              <Chip
                label="筛选"
                expanded={dropped}
                sunken={dropped}
                onPress={() => setDropped(!dropped)}
              />
            </View>
            <View className="flex-1">
              <Text className="p-4 text-soft-md text-soft-text-secondary">下面的页面</Text>
              <FilterDropdown
                visible={dropped}
                onClose={() => setDropped(false)}
                footer={
                  <Button label="完成" className="flex-1" onPress={() => setDropped(false)} />
                }
              >
                <Content />
              </FilterDropdown>
            </View>
          </View>
        </InPage>
      </Case>
      <BottomSheet visible={open === "sheet"} onClose={close} title="底部弹层" actions={done}>
        <Content />
      </BottomSheet>
      <Dialog
        visible={open === "dialog"}
        onRequestClose={close}
        title="对话框"
        actions={<Button label="完成" onPress={close} />}
      >
        <Content />
      </Dialog>
      <Popup visible={open === "popup"} onDismiss={close} className="gap-3 p-4">
        <Content />
        <Button label="完成" onPress={close} />
      </Popup>
      <Drawer
        visible={open === "drawer"}
        onClose={close}
        header={
          <Text className="text-soft-xl font-soft-semibold text-soft-text-primary">侧边抽屉</Text>
        }
        footer={<Button variant="secondary" label="完成" onPress={close} />}
      >
        <Content />
      </Drawer>
    </Section>
  );
}
