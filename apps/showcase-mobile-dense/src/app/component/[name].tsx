import { useLocalSearchParams } from "expo-router";
import { DemoPage } from "../../demo-page";
import { findComponent } from "../../gallery";

/** 单独看一个组件 */
export default function ComponentScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const component = findComponent(name);
  return <DemoPage title={component?.title ?? name} names={component ? [component.name] : []} />;
}
