import { useRouter } from "expo-router";
import { View } from "react-native";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { useColor } from "@/components/ui/lib";
import { ListGroup, ListItem } from "@/components/ui/list";
import { Text } from "@/components/ui/text";
import { BrandScope, setBrand, useBrand } from "./brand";
import { BRANDS, type BrandName, brandVariables } from "./brand-colors";
import { THEMES } from "./layouts/screens/settings";
import { NETWORKS, useNetworkChoice } from "./network";
import { MoonIcon, UserRoundIcon, WifiIcon } from "./sample-icons";
import { STARTS, useStartChoice } from "./session";
import { useThemeChoice } from "./theme";

/** 示例应用的入口：先选好品牌色、从哪开始和网络情形，再打开。上面的卡片跟着选的品牌色变 */
export function SampleEntry() {
  const router = useRouter();
  const brand = useBrand();
  const start = useStartChoice();
  const network = useNetworkChoice();
  const theme = useThemeChoice();
  const blue = useColor("brand-solid");
  return (
    <>
      <View className="gap-2">
        <BrandScope>
          <View className="items-center gap-4 rounded-ui-3xl bg-ui-bg-surface p-5 shadow-ui-sm">
            <BrandLogo />
            <View className="items-center gap-1">
              <Text
                accessibilityRole="header"
                className="text-ui-xl font-semibold text-ui-text-primary"
              >
                示例应用
              </Text>
              <Text className="text-center text-ui-md text-ui-text-secondary">
                登录、搜索、报名、收藏和设置都能走通
              </Text>
            </View>
            <Button
              label="打开应用"
              onPress={() => router.push(start === "first" ? "/sample/welcome" : "/sample")}
              className="self-stretch"
              testID="open-sample"
            />
          </View>
        </BrandScope>
        <Text className="text-ui-xs text-ui-text-secondary">
          打开后，从屏幕左边缘往右滑，或者用系统的返回键，就能回到这里。
        </Text>
      </View>
      {/* 选颜色的列表不放进 BrandScope：换色时会重新挂载，读屏正停在哪一行就丢了 */}
      <ListGroup
        title="品牌色"
        footer="只换示例应用的颜色。“组件”和“页面”一直是默认的蓝色，方便和设计稿对照。"
        divider="inset-avatar"
      >
        {(Object.keys(BRANDS) as BrandName[]).map((name) => (
          <ListItem
            key={name}
            leading={
              <View
                className="h-6 w-6 rounded-ui-full"
                style={{ backgroundColor: solidOf(name) ?? blue }}
              />
            }
            title={BRANDS[name].title}
            selected={name === brand}
            trailing={name === brand ? undefined : null}
            onPress={() => setBrand(name)}
            testID={`brand-${name}`}
          />
        ))}
      </ListGroup>
      <ListGroup
        title="打开时的样子"
        footer="退回这里再打开，示例应用里做过的事都会重新开始。"
        divider="inset-icon"
      >
        <ListItem
          icon={UserRoundIcon}
          title="从哪开始"
          value={STARTS[start]}
          onPress={() => router.push("/option/start")}
        />
        <ListItem
          icon={WifiIcon}
          title="网络情形"
          value={NETWORKS[network]}
          onPress={() => router.push("/option/network")}
        />
        <ListItem
          icon={MoonIcon}
          title="深浅色"
          value={THEMES.find(({ value }) => value === theme)?.label}
          onPress={() => router.push("/appearance")}
        />
      </ListGroup>
    </>
  );
}

/** 按钮用的底色。默认的蓝色在主题里，这里没有 */
function solidOf(name: BrandName) {
  const variables = brandVariables(BRANDS[name]);
  return variables["--color-ui-brand-solid"] ?? variables["--ui-palette-brand-600"];
}
