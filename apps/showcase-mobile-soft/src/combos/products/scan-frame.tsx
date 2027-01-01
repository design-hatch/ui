import { useState } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Button } from "@ui/mobile-soft/button";
import { ImageIcon, QrCodeIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { Overlay } from "@ui/mobile-soft/overlay";
import { ScanFrame, type ScanFrameState } from "../../components/scan-frame";
import { ScanTool } from "../../components/scan-tool";
import { SegmentedControl } from "@ui/mobile-soft/segmented-control";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { FlashlightIcon } from "../../sample-icons";
import { Section } from "../../section";

const STATES: { value: ScanFrameState; label: string }[] = [
  { value: "scanning", label: "扫描中" },
  { value: "detected", label: "已识别" },
  { value: "error", label: "无法识别" },
];

/** 代替相机画面：一块渐变，取景框的位置放一个二维码图标 */
function Camera() {
  const from = useColor("brand-muted");
  const to = useColor("border-strong");
  const ink = useColor("bg-media");
  // 写成 100% 时，Android 上弹层打开后再变高，图不会跟着变
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View className="absolute inset-0">
      <View onLayout={(event) => setSize(event.nativeEvent.layout)} className="absolute inset-0">
        <Svg {...size}>
          <Defs>
            <LinearGradient id="camera" x1="1" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={from} />
              <Stop offset="1" stopColor={to} />
            </LinearGradient>
          </Defs>
          <Rect {...size} fill="url(#camera)" />
        </Svg>
      </View>
      <View style={{ flex: 2 }} />
      <View style={{ height: 248 }} className="items-center justify-center">
        <QrCodeIcon size={160} color={ink} />
      </View>
      <View style={{ flex: 3 }} />
    </View>
  );
}

/** 整页看：点一下画面换一种状态，扫码框不挡住点按 */
function Page({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [torch, setTorch] = useState(false);
  return (
    <View className="flex-1 bg-soft-bg-media">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="换一种状态"
        onPress={() => setStep(step + 1)}
        className="absolute inset-0"
      >
        <Camera />
      </Pressable>
      <ScanFrame state={STATES[step % STATES.length]?.value} />
      <TopBar
        surface="media"
        align="center"
        title="扫一扫"
        leading={<TopBarBack onPress={onClose} />}
      />
      <View pointerEvents="none" className="flex-1" />
      <View
        pointerEvents="box-none"
        style={{ paddingBottom: insets.bottom + 32 }}
        className="flex-row justify-center gap-16 px-4 pt-3"
      >
        <ScanTool
          icon={FlashlightIcon}
          label="手电筒"
          on={torch}
          onPress={() => setTorch(!torch)}
        />
        <ScanTool icon={ImageIcon} label="相册" onPress={() => setStep(1)} />
      </View>
    </View>
  );
}

export function ScanFrameDemo() {
  const [state, setState] = useState<ScanFrameState>("scanning");
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Section title="扫码框">
        <SegmentedControl items={STATES} value={state} onValueChange={setState} />
        <View className="h-90 overflow-hidden rounded-soft-2xl">
          <Camera />
          {/* 整页打开时这里看不见，停住 */}
          <ScanFrame state={state} paused={paused || open} testID="scan-frame" />
        </View>
        <View className="flex-row gap-2">
          <Button
            variant="elevated"
            size="sm"
            label={paused ? "继续扫描" : "停住扫描线"}
            onPress={() => setPaused(!paused)}
          />
          <Button variant="elevated" size="sm" label="整页看" onPress={() => setOpen(true)} />
        </View>
      </Section>
      <Overlay visible={open} onDismiss={() => setOpen(false)}>
        {() => <Page onClose={() => setOpen(false)} />}
      </Overlay>
    </>
  );
}
