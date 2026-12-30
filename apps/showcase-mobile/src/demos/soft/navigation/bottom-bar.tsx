import { type ReactNode, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar } from "@ui/mobile-soft/bottom-bar";
import { Button } from "@ui/mobile-soft/button";
import { TrashIcon } from "@ui/mobile-soft/icons";
import { Overlay } from "@ui/mobile-soft/overlay";
import { Text } from "@ui/mobile-soft/text";
import { TextField } from "@ui/mobile-soft/text-field";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { InPage } from "../../../pane";
import { FolderInputIcon, MessageIcon, ShareIcon, StarIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const nothing = () => {};
const primary = { label: "主要操作", onPress: nothing };
const TOOLS = [
  { icon: StarIcon, label: "收藏", onPress: nothing },
  { icon: MessageIcon, label: "评论", onPress: nothing },
];

/** 示例排在页面中间，不用让出安全区和键盘；左右铺满屏幕 */
function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      <InPage>
        <View className="-mx-4">{children}</View>
      </InPage>
    </View>
  );
}

/** 批量选择：点删除后原位换成确认 */
function SelectBar({ count = 3, className }: { count?: number; className?: string }) {
  const [confirming, setConfirming] = useState(false);
  const none = count === 0;
  return (
    <BottomBar
      variant="select"
      avoidKeyboard={false}
      className={className}
      items={[
        { icon: ShareIcon, label: "分享", onPress: nothing, disabled: none },
        { icon: FolderInputIcon, label: "移动", onPress: nothing, disabled: none },
        { icon: StarIcon, label: "收藏", onPress: nothing, disabled: none },
        {
          icon: TrashIcon,
          label: "删除",
          onPress: () => setConfirming(true),
          danger: true,
          disabled: none,
        },
      ]}
      confirm={
        confirming
          ? {
              title: `删除这 ${count} 项？`,
              description: "删除后不能恢复。",
              primary: { label: `删除 ${count} 项`, onPress: () => setConfirming(false) },
              onCancel: () => setConfirming(false),
            }
          : undefined
      }
    />
  );
}

type PageName = "input" | "select";

/** 整页看：让出安全区。有输入框的那一页弹出键盘时，按钮停在键盘上面 */
function Page({ name, onClose }: { name: PageName; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const [text, setText] = useState("");
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar title={name === "input" ? "带输入" : "批量选择"} onBack={onClose} />
      {/* 多套一层，顶部栏以下才是它的父级 */}
      <View className="flex-1">
        <ScrollView
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            ...sides,
            gap: 12,
            paddingTop: 16,
            paddingBottom: name === "select" ? insets.bottom + 88 : 16,
          }}
        >
          {name === "input" && <TextField label="名称" value={text} onChangeText={setText} />}
          {Array.from({ length: 16 }, (_, index) => (
            <View key={index} className="rounded-soft-2xl bg-soft-bg-surface p-4 shadow-soft-sm">
              <Text className="text-soft-md text-soft-text-primary">第 {index + 1} 条内容</Text>
            </View>
          ))}
        </ScrollView>
        {name === "input" ? (
          <BottomBar covering primary={{ label: "保存", onPress: onClose }} />
        ) : (
          <SelectBar className="absolute inset-x-0 bottom-0" />
        )}
      </View>
    </View>
  );
}

export function BottomBarDemo() {
  const [page, setPage] = useState<PageName | null>(null);
  const [saving, setSaving] = useState(false);
  const close = () => setPage(null);
  const save = {
    label: saving ? "正在提交" : "提交",
    status: saving ? ("loading" as const) : ("idle" as const),
    onPress: () => {
      setSaving(true);
      setTimeout(() => setSaving(false), 2000);
    },
  };
  return (
    <>
      <Section title="底部操作栏">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="弹出键盘" onPress={() => setPage("input")} />
          <Button variant="elevated" label="批量选择" onPress={() => setPage("select")} />
        </View>
        <State label="单个按钮">
          <BottomBar avoidKeyboard={false} primary={primary} />
        </State>
        <State label="单个按钮，遮住内容">
          <BottomBar avoidKeyboard={false} covering primary={primary} />
        </State>
        <State label="两个按钮，提交时左边跟着禁用">
          <BottomBar
            variant="double"
            avoidKeyboard={false}
            primary={save}
            secondary={{ label: "上一步", onPress: nothing }}
          />
        </State>
        <State label="按钮纵排，遮住内容，放在白色页面上">
          <BottomBar
            variant="stacked"
            avoidKeyboard={false}
            covering
            surface
            primary={primary}
            secondary={{ label: "次要操作", onPress: nothing }}
          />
        </State>
        <State label="图标加按钮，遮住内容">
          <BottomBar
            variant="tools"
            avoidKeyboard={false}
            covering
            items={TOOLS}
            primary={primary}
          />
        </State>
        <State label="说明加按钮">
          <BottomBar
            variant="info"
            avoidKeyboard={false}
            title="免费"
            description="还剩 4 个名额"
            primary={primary}
          />
        </State>
        <State label="说明加按钮，说明很长">
          <BottomBar
            variant="info"
            avoidKeyboard={false}
            title="12月26日 周六"
            description="08:30 在集合地点的东门门口集合"
            primary={{ label: "下一步", onPress: nothing }}
          />
        </State>
        <State label="批量选择，点删除换成确认">
          <SelectBar />
        </State>
        <State label="批量选择，一项都没选">
          <SelectBar count={0} />
        </State>
      </Section>
      <Overlay visible={page !== null} onDismiss={close}>
        {() => page && <Page name={page} onClose={close} />}
      </Overlay>
    </>
  );
}
