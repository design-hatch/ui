import { useLocalSearchParams } from "expo-router";
import { DemoPage } from "../../demo-page";
import { type Category, componentsIn } from "../../gallery";

/** 一整类组件排在一页，和设计稿组件库的一页对应 */
export default function CategoryScreen() {
  const { name } = useLocalSearchParams<{ name: Category }>();
  const names = componentsIn(name).map((component) => component.name);
  return <DemoPage title={name} names={names} />;
}
