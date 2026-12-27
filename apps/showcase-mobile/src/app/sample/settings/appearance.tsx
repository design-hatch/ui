import { useRouter } from "expo-router";
import { Appearance } from "../../../layouts/screens/settings";

export default function AppearanceScreen() {
  return <Appearance onBack={useRouter().back} />;
}
