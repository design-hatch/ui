import { View } from "react-native";
import { AvatarDemo } from "./demos/avatar";
import { BadgeDemo } from "./demos/badge";
import { ButtonDemo } from "./demos/button";
import { DialogDemo } from "./demos/dialog";
import { IconButtonDemo } from "./demos/icon-button";
import { ListDemo } from "./demos/list";
import { PageStateDemo } from "./demos/page-state";
import { SpinnerDemo } from "./demos/spinner";
import { StatusIconDemo } from "./demos/status-icon";
import { TagDemo } from "./demos/tag";
import { TextFieldDemo } from "./demos/text-field";

/** 各组件的主要状态，和设计稿逐一对照用，顺序跟设计稿组件库的页面走。示例在 demos/ 里，和组件同名 */
export function Gallery() {
  return (
    <View className="gap-8 p-4">
      <ButtonDemo />
      <IconButtonDemo />
      <TextFieldDemo />
      <ListDemo />
      <AvatarDemo />
      <TagDemo />
      <BadgeDemo />
      <DialogDemo />
      <StatusIconDemo />
      <SpinnerDemo />
      <PageStateDemo />
    </View>
  );
}
