import "./global.css";
import { StatusBar } from "expo-status-bar";
import { Appearance, ScrollView, useColorScheme, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Gallery } from "./gallery";

export function App() {
  const dark = useColorScheme() === "dark";
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-ui-bg-page">
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            <View className="px-4 pt-4">
              <Button
                variant="secondary"
                size="sm"
                className="self-end"
                label={dark ? "换成浅色" : "换成深色"}
                onPress={() => Appearance.setColorScheme(dark ? "light" : "dark")}
              />
            </View>
            <Gallery />
          </ScrollView>
        </SafeAreaView>
      </View>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
