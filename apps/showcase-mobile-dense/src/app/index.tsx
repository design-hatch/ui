import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@ui/mobile-dense/button";
import { ChevronRightIcon } from "@ui/mobile-dense/icons";
import { ListGroup, ListItem } from "@ui/mobile-dense/list";
import { useSides } from "@ui/mobile-dense/use-sides";
import { CATEGORIES, componentsIn } from "../gallery";
import { Header } from "../header";

/** 目录：这一套的组件逐个看各种样子，或者一整类排在一页看 */
export default function IndexScreen() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-dense-bg-page">
      <Header title="dense 组件展示" />
      <ScrollView contentContainerStyle={{ ...useSides(), paddingBottom: bottom + 24 }}>
        {CATEGORIES.map((category) => (
          <View key={category}>
            <ListGroup title={category}>
              {componentsIn(category).map(({ name, title }) => (
                <ListItem
                  key={name}
                  title={title}
                  onPress={() => router.push(`/component/${name}`)}
                  testID={name}
                />
              ))}
            </ListGroup>
            <Button
              variant="ghost"
              size="sm"
              label="排在一页看"
              trailingIcon={ChevronRightIcon}
              onPress={() => router.push(`/category/${category}`)}
              // 贴着上面这一组，和下一组隔开
              className="mx-2 mb-5 mt-1 self-end"
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
