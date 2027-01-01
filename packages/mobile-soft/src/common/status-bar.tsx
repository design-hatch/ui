/*
 * 状态栏上的字用白的还是黑的。
 *
 * 由每一屏的导航选项决定，换页时自动跟着变。不用 expo-status-bar 的组件：有了原生导航，它在 iOS 上不起作用。
 */

import { Stack } from "expo-router";
import { useColorScheme } from "react-native";

/** 状态栏上的字：页面底色上跟随明暗，深色的图上固定用白字 */
export function useStatusBarStyle(onPicture = false) {
  const dark = useColorScheme() === "dark";
  return dark || onPicture ? "light" : "dark";
}

export type PictureStatusBarProps = {
  /** 状态栏下面是不是深色的图。是的话固定用白字 */
  onPicture: boolean;
};

/**
 * 图铺到屏幕最上边的页面，由路由放一个，图滚走以后把 onPicture 改成 false。
 * 这样的页面不要一进来就打开弹层：Android 的弹层在弹出那一刻抄走状态栏的字色，页面还没切完就抄到上一页的
 */
export function PictureStatusBar({ onPicture }: PictureStatusBarProps) {
  return <Stack.Screen options={{ statusBarStyle: useStatusBarStyle(onPicture) }} />;
}
