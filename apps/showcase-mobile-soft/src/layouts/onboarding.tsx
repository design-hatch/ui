import { type ComponentRef, type ComponentType, useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaFrame } from "react-native-safe-area-context";
import { BottomSheet } from "@ui/mobile-soft/bottom-sheet";
import { Button } from "@ui/mobile-soft/button";
import { Dialog } from "@ui/mobile-soft/dialog";
import { Divider } from "@ui/mobile-soft/divider";
import { FileTextIcon } from "@ui/mobile-soft/icons";
import { ListItem } from "@ui/mobile-soft/list";
import { PageIndicator } from "@ui/mobile-soft/page-indicator";
import { Text } from "@ui/mobile-soft/text";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { ActionBar } from "../components/action-bars";
import { ShieldCheckIcon } from "../sample-icons";
import { GatherArt, RemindArt, TogetherArt } from "./onboarding-art";

/** 用户协议、隐私政策，引导和登录都会用到 */
export type Agreement = "terms" | "privacy";

/** 标题说好处，不说功能名 */
const PAGES: readonly { art: ComponentType; title: string; text: string }[] = [
  {
    art: GatherArt,
    title: "重要的东西都在一处",
    text: "日程、文件和清单放在一起，找起来不费劲。",
  },
  { art: RemindArt, title: "到点提醒，不再错过", text: "设一次就好，时间到了会轻轻告诉你。" },
  {
    art: TogetherArt,
    title: "和家人朋友一起用",
    text: "共享日程和清单，谁做了什么一目了然。",
  },
];

export type OnboardingPageProps = {
  /** 从第几页开始，0 是第 1 页 */
  initialPage?: number;
  /** 第一次打开时是 asking：先请用户看协议。已经同意过就不传 */
  initialPrivacy?: "asking" | "declined";
  /** 弹层会先收起来，等这里结束再弹出来：它盖住整个屏幕，打开的页面会被挡在下面 */
  onOpenAgreement: (agreement: Agreement) => Promise<void>;
  /** 同意之前不收集信息，也不申请权限 */
  onAgree: () => void;
  /** 不同意，先逛逛：进浏览模式，点到登录、收藏、报名时再请用户看协议 */
  onBrowse: () => void;
  /** 点了“跳过”或“开始使用”，以后不再出现 */
  onDone: () => void;
};

/** 设计稿“引导”：隐私同意、不同意，三页介绍。“跳过”、圆点和按钮不动，只有中间左右滑 */
export function OnboardingPage({
  initialPage = 0,
  initialPrivacy,
  onOpenAgreement,
  onAgree,
  onBrowse,
  onDone,
}: OnboardingPageProps) {
  const { width } = useSafeAreaFrame();
  const sides = useSides(16);
  const still = useReducedMotion();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(initialPage);
  const [privacy, setPrivacy] = useState(initialPrivacy);
  const [reading, setReading] = useState(false);
  // 只在一开始和屏幕变宽变窄时定位，之后由手指和按钮决定
  const start = useMemo(() => ({ x: page * width, y: 0 }), [width]);
  const last = page === PAGES.length - 1;

  const read = async (agreement: Agreement) => {
    setReading(true);
    try {
      await onOpenAgreement(agreement);
    } finally {
      setReading(false);
    }
  };

  return (
    <View className="flex-1 bg-soft-bg-page">
      {/* 最后一页没有“跳过”，顶部栏还占着位置，内容不会往上跳 */}
      <TopBar
        trailing={last ? undefined : <Button variant="ghost" label="跳过" onPress={onDone} />}
      />
      <ScrollView
        key={width}
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={start}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          const next = Math.round(nativeEvent.contentOffset.x / width);
          setPage(Math.min(PAGES.length - 1, Math.max(0, next)));
        }}
      >
        {PAGES.map(({ art: Art, title, text }, index) => (
          <View
            key={title}
            // 读屏只念眼前的这一页
            accessibilityElementsHidden={index !== page}
            importantForAccessibility={index === page ? "auto" : "no-hide-descendants"}
            className="gap-6 pt-2"
            style={{ ...sides, width }}
          >
            <Art />
            <View className="gap-2">
              <Text
                accessibilityRole="header"
                className="text-center text-soft-3xl font-bold leading-8 text-soft-text-primary"
              >
                {title}
              </Text>
              <Text className="text-center text-soft-lg text-soft-text-secondary">{text}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <PageIndicator index={page} count={PAGES.length} className="mb-11 mt-6 self-center" />
      <ActionBar
        primary={{
          label: last ? "开始使用" : "继续",
          onPress: () => {
            if (last) onDone();
            else pager.current?.scrollTo({ x: (page + 1) * width, animated: !still });
          },
        }}
      />
      <BottomSheet
        visible={privacy === "asking" && !reading}
        title="用户协议和隐私政策"
        padded={false}
        primary={{
          label: "同意并继续",
          onPress: () => {
            setPrivacy(undefined);
            onAgree();
          },
        }}
        secondary={{ label: "不同意", onPress: () => setPrivacy("declined") }}
      >
        <View className="pb-4 pt-2">
          <Text className="px-4 text-soft-lg text-soft-text-secondary">
            登录会用到手机号或邮箱，看附近的活动会用到位置，都等用到时再向你申请。具体怎么用，写在这两份文件里。
          </Text>
          <ListItem icon={FileTextIcon} title="用户协议" onPress={() => read("terms")} />
          <View className="px-4">
            <Divider />
          </View>
          <ListItem icon={ShieldCheckIcon} title="隐私政策" onPress={() => read("privacy")} />
        </View>
      </BottomSheet>
      <Dialog
        visible={privacy === "declined"}
        title="不同意也能先逛逛"
        message="只看内容不收集个人信息。登录、收藏和报名要先同意，到时候再问你。"
        onRequestClose={() => setPrivacy("asking")}
        actions={
          <>
            <Button variant="secondary" label="返回" onPress={() => setPrivacy("asking")} />
            <Button
              label="先逛逛"
              onPress={() => {
                setPrivacy(undefined);
                onBrowse();
              }}
            />
          </>
        }
      />
    </View>
  );
}
