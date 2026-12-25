import "./global.css";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Appearance, ScrollView, useColorScheme, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toast";
import { CATEGORIES, type Category, Gallery } from "./gallery";

export function App() {
  const dark = useColorScheme() === "dark";
  const [category, setCategory] = useState<Category>(CATEGORIES[0]);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View className="flex-1 bg-ui-bg-page">
          <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
            <View className="flex-row flex-wrap items-center gap-1 px-4 py-2">
              {CATEGORIES.map((name) => (
                <Button
                  key={name}
                  variant={name === category ? "secondary" : "ghost"}
                  size="sm"
                  label={name}
                  onPress={() => setCategory(name)}
                />
              ))}
              <Button
                variant="elevated"
                size="sm"
                className="ml-auto"
                label={dark ? "换成浅色" : "换成深色"}
                onPress={() => Appearance.setColorScheme(dark ? "light" : "dark")}
              />
            </View>
            {/* 换页时重新挂载，回到顶部 */}
            <ScrollView
              key={category}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
              contentContainerStyle={{ paddingBottom: 48 }}
            >
              <Gallery category={category} />
            </ScrollView>
          </SafeAreaView>
        </View>
        <StatusBar style="auto" />
        <Toaster />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
