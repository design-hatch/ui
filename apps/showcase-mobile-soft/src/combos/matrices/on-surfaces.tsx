import { useState } from "react";
import { View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Badge } from "@ui/mobile-soft/badge";
import { Button } from "@ui/mobile-soft/button";
import { Chip } from "@ui/mobile-soft/chip";
import { DescriptionItem, DescriptionList } from "@ui/mobile-soft/description-list";
import type { Surface } from "@ui/mobile-soft/environment";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { InboxIcon } from "@ui/mobile-soft/icons";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { SearchField } from "@ui/mobile-soft/search-field";
import { SelectField } from "@ui/mobile-soft/select-field";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { TextArea } from "@ui/mobile-soft/text-area";
import { TextButton } from "@ui/mobile-soft/text-button";
import { TextField } from "@ui/mobile-soft/text-field";
import { Section } from "../../section";
import { Case, SURFACE_NAMES, Swatch } from "../matrix";

const nothing = () => {};

/** 会跟着底色变的那几样，加上放在旁边对照的 */
function Controls() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const [chip, setChip] = useState(true);
  return (
    <View className="gap-3">
      <TextField label="文本框" value={text} onChangeText={setText} />
      <SearchField placeholder="搜索框" value={query} onChangeText={setQuery} cancelable={false} />
      <SelectField label="选择框" value="" placeholder="请选择" onPress={nothing} />
      <TextArea label="多行文本" value={note} onChangeText={setNote} />
      <View className="flex-row flex-wrap gap-2">
        <Chip label="选中的" selected={chip} onPress={() => setChip(!chip)} />
        <Chip label="没选的" onPress={nothing} />
        <Chip label="能展开" expanded={false} onPress={nothing} />
        <Chip label="禁用" disabled />
      </View>
      <ListGroup>
        <ListItem title="列表分组" value="第一行" onPress={nothing} />
        <ListItem title="第二行" onPress={nothing} />
      </ListGroup>
      <DescriptionList>
        <DescriptionItem label="描述列表" value="第一行" />
        <DescriptionItem label="第二行" value="内容" />
      </DescriptionList>
      <Marks />
    </View>
  );
}

/** 角标外面那一圈跟着底色走；图标按钮在画面上自己垫上底 */
function Marks() {
  return (
    <View className="flex-row flex-wrap items-center gap-3">
      <IconButton icon={InboxIcon} onPress={nothing} />
      <IconButton icon={InboxIcon} badge={<Badge count={3} />} onPress={nothing} />
      <IconButton size="sm" icon={InboxIcon} badge={<Badge />} onPress={nothing} />
      <Avatar name="头像" badge={<Badge tone="success" />} badgePosition="bottom" />
      <Tag label="标签" />
      <TextButton label="文字操作" onPress={nothing} />
    </View>
  );
}

const PLAIN: Surface[] = ["page", "surface", "sunken"];
const PICTURES: Surface[] = ["image", "media"];

/** 同样的一批控件放在五种底色上：输入类的在白色上换成凹陷底色，图标按钮在画面上垫上底 */
export function OnSurfacesMatrix() {
  return (
    <Section title="底色 × 控件">
      {PLAIN.map((surface) => (
        <Case key={surface} label={SURFACE_NAMES[surface]}>
          <Swatch surface={surface}>
            <Controls />
          </Swatch>
        </Case>
      ))}
      <Text className="text-soft-xs text-soft-text-secondary">
        画面上只放图标按钮、角标和自己带底色的控件：输入框、文字操作这些在画面上看不清，不往上放。
      </Text>
      {PICTURES.map((surface) => (
        <Case key={surface} label={SURFACE_NAMES[surface]}>
          <Swatch surface={surface} className="flex-row flex-wrap items-center gap-3">
            <IconButton icon={InboxIcon} onPress={nothing} />
            <IconButton icon={InboxIcon} badge={<Badge count={3} />} onPress={nothing} />
            <IconButton size="sm" icon={InboxIcon} badge={<Badge />} onPress={nothing} />
            <IconButton icon={InboxIcon} disabled />
            <Button variant="elevated" size="sm" label="白底按钮" onPress={nothing} />
            <Tag label="标签" />
          </Swatch>
        </Case>
      ))}
    </Section>
  );
}
