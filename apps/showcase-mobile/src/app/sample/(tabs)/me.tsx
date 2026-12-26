import { useScrollToTop } from "expo-router";
import { type ComponentRef, useRef } from "react";
import type { ScrollView } from "react-native";
import { MePage } from "../../../layouts/me";
import { soon } from "../../../soon";

export default function MeScreen() {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(ref);
  return <MePage ref={ref} onScan={soon} onSettings={soon} onProfile={soon} onOpen={soon} />;
}
