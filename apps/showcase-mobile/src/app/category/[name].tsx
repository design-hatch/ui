import { useLocalSearchParams } from "expo-router";
import { DemoPage } from "../../demo-page";
import { type Category, componentsIn, styleFrom } from "../../gallery";

/** 一整类组件排在一页，和设计稿组件库的一页对应。看第二套时地址后面加 ?style=dense */
export default function CategoryScreen() {
  const params = useLocalSearchParams<{ name: Category; style?: string }>();
  const style = styleFrom(params.style);
  const names = componentsIn(params.name, style).map((component) => component.name);
  return <DemoPage title={params.name} names={names} style={style} />;
}
