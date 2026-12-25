import { View } from "react-native";
import { ButtonDemo } from "./demos/button";
import { DialogDemo } from "./demos/dialog";
import { ListDemo } from "./demos/list";
import { PageStateDemo } from "./demos/page-state";
import { TextFieldDemo } from "./demos/text-field";

/** 五个组件的主要状态，和设计稿逐一对照用。示例在 demos/ 里，和组件同名 */
export function Gallery() {
  return (
    <View className="gap-8 p-4">
      <ButtonDemo />
      <TextFieldDemo />
      <ListDemo />
      <DialogDemo />
      <PageStateDemo />
    </View>
  );
}
