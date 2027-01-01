import { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { QrCodeIcon } from "@ui/mobile-soft/icons";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import type { ScanFrameState } from "../../components/scan-frame";
import { PictureStatusBar } from "@ui/mobile-soft/status-bar";
import { BarcodeIcon } from "../../sample-icons";
import { soon } from "../../soon";
import type { Screens } from "../names";
import { ScanForbiddenPage, ScanPage } from "../scan";

export const SCAN: Screens<"扫码"> = {
  扫码_扫描中: ({ onBack }) => <Scan state="scanning" onBack={onBack} />,
  扫码_已识别: ({ onBack }) => <Scan state="detected" onBack={onBack} />,
  扫码_无法识别: ({ onBack }) => <Scan state="error" code={BarcodeIcon} onBack={onBack} />,
  扫码_没有相机权限: ({ onBack }) => (
    <ScanForbiddenPage onOpenSettings={soon} onPickImage={soon} onBack={onBack} />
  ),
};

function Scan({
  state,
  code,
  onBack,
}: {
  state: ScanFrameState;
  code?: IconComponent;
  onBack: () => void;
}) {
  const [torch, setTorch] = useState(false);
  return (
    <>
      <PictureStatusBar onPicture />
      <ScanPage
        camera={<SampleCamera code={code} />}
        state={state}
        torch={torch}
        onTorchChange={setTorch}
        onPickImage={soon}
        onBack={onBack}
      />
    </>
  );
}

const PAPER = 192;

/** 代替相机画面：一块渐变，取景框的位置放一张印着码的纸 */
function SampleCamera({ code: Code = QrCodeIcon }: { code?: IconComponent }) {
  const area = useWindowDimensions();
  const edge = useColor("border-strong");
  const middle = useColor("border-default");
  const ink = useColor("bg-media");
  return (
    <>
      <Svg width={area.width} height={area.height}>
        <Defs>
          <LinearGradient id="sample-camera" x1="0.75" y1="0.07" x2="0.25" y2="0.93">
            <Stop offset="0" stopColor={edge} />
            <Stop offset="0.5" stopColor={middle} />
            <Stop offset="1" stopColor={edge} />
          </LinearGradient>
        </Defs>
        <Rect width={area.width} height={area.height} fill="url(#sample-camera)" />
      </Svg>
      {/* 和取景框一样，上面留两份空，下面留三份 */}
      <View
        style={{
          position: "absolute",
          left: (area.width - PAPER) / 2,
          top: (area.height - 248) * 0.4 + (248 - PAPER) / 2,
          width: PAPER,
          height: PAPER,
        }}
        className="items-center justify-center rounded-soft-md bg-soft-text-on-media"
      >
        <Code size={152} color={ink} />
      </View>
    </>
  );
}
