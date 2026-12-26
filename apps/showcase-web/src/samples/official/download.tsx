import {
  Bell,
  FolderInput,
  Laptop,
  Monitor,
  Smartphone,
  TabletSmartphone,
  WifiOff,
} from "lucide-react";
import { DeviceFrame } from "@/components/ui/device-frame";
import { QrCode } from "@/components/ui/qr-code";
import type { Installer } from "../../layouts/download";
import { Mockup, PhonePreview } from "../app-preview";
import { QrPlaceholder } from "../qr-placeholder";

// 下载页的内容，照抄设计稿 web-layouts.pen。示例没有真的安装包，所以不写 download
export const INSTALLERS: Installer[] = [
  {
    system: "mac",
    icon: <Laptop />,
    platform: "Mac",
    requirement: "macOS 14 及以上",
    href: "/files/mac",
  },
  {
    system: "windows",
    icon: <Monitor />,
    platform: "Windows",
    requirement: "Windows 10 及以上",
    href: "/files/windows",
  },
  {
    system: "ios",
    icon: <Smartphone />,
    platform: "iPhone 和 iPad",
    requirement: "iOS 17 及以上",
    href: "/files/ios",
  },
  {
    system: "android",
    icon: <TabletSmartphone />,
    platform: "Android",
    requirement: "Android 10 及以上",
    href: "/files/android",
  },
];

/** 示例只有浏览器，就看浏览器的。项目在服务端看请求里的 User-Agent */
export function systemOf(userAgent: string): Installer["system"] | undefined {
  if (/iPhone|iPad/.test(userAgent)) return "ios";
  if (/Android/.test(userAgent)) return "android";
  if (/Windows/.test(userAgent)) return "windows";
  return /Macintosh/.test(userAgent) ? "mac" : undefined;
}

export const DOWNLOAD_QR = (
  <QrCode label="下载手机版的二维码" image={<QrPlaceholder />} description="用手机扫码下载" />
);

export const DOWNLOAD_SCREEN = (
  <Mockup label="产品截图：手机上看今天和明天的安排">
    <DeviceFrame type="phone">
      <PhonePreview />
    </DeviceFrame>
  </Mockup>
);

export const BENEFITS = [
  { icon: <WifiOff />, title: "断网也能写", description: "先存在本机，联网后自动合并。" },
  { icon: <Bell />, title: "只提醒要紧的", description: "被提到、快到期时才通知你。" },
  {
    icon: <FolderInput />,
    title: "拖进来就行",
    description: "照片、表格和旧文档直接拖进窗口。",
  },
];

/** 后三条的答案设计稿没写，是补的示例 */
export const DOWNLOAD_QUESTIONS = [
  {
    question: "一个账号能装几台设备？",
    answer: "不限台数。登录同一个账号后内容自动同步，在账号设置里可以看到所有登录过的设备。",
  },
  {
    question: "旧版本还能用吗？",
    answer: "发布后一年内的版本都能用。太旧的会提示更新，更新前写好的内容不受影响。",
  },
  {
    question: "怎么关掉自动更新？",
    answer: "在应用的“设置”里找到“更新”，关掉“自动安装”。有新版本时仍会提醒一次。",
  },
  {
    question: "不想安装，能直接在网页里用吗？",
    answer: "可以。网页版的功能和电脑版一样，只是断网时不能继续写。",
  },
];
