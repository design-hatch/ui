import { useRouter, useScrollToTop } from "expo-router";
import { type ComponentRef, useRef } from "react";
import type { ScrollView } from "react-native";
import { type MeEntry, MePage } from "../../../layouts/me";
import { SignedOutPage } from "../../../layouts/signed-out";
import { useSession } from "../../../sample-app/session";
import { soon } from "../../../soon";

export default function MeScreen() {
  const router = useRouter();
  const { signedIn, account, need } = useSession();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(ref);
  const actions = {
    onScan: soon,
    onSettings: () => router.push("/sample/settings"),
    onOpen: (entry: MeEntry) =>
      entry === "help" || entry === "about" ? router.push(`/sample/${entry}`) : soon(),
  };
  return signedIn ? (
    <MePage
      ref={ref}
      {...actions}
      name={account.profile.nickname}
      avatar={account.avatar}
      saved={account.saved.length}
      onProfile={() => router.push("/sample/settings/profile")}
      onSaved={() => router.push("/sample/saved")}
      onShortcut={soon}
    />
  ) : (
    <SignedOutPage ref={ref} {...actions} onLogin={() => need()} />
  );
}
