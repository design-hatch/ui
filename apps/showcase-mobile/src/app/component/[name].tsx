import { useLocalSearchParams } from "expo-router";
import { DemoPage } from "../../demo-page";
import { findComponent, styleFrom } from "../../gallery";

/** 单独看一个组件。看第二套时地址后面加 ?style=dense */
export default function ComponentScreen() {
  const params = useLocalSearchParams<{ name: string; style?: string }>();
  const style = styleFrom(params.style);
  const component = findComponent(params.name, style);
  return (
    <DemoPage
      title={component?.title ?? params.name}
      names={component ? [component.name] : []}
      style={style}
    />
  );
}
