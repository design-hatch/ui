import type { ButtonProps } from "@ui/mobile-soft/button";
import { RefreshIcon } from "@ui/mobile-soft/icons";

/**
 * 提交、重试的按钮现在画成什么样，展开到 Button 上。组件库的按钮只管加载，没成功是页面的事，
 * 在这里拼：换成浅红，加重试图标。按钮上的字由各页自己写
 */
export function resultLook(
  status: "idle" | "waiting" | "loading" | "failed",
): Pick<ButtonProps, "variant" | "icon" | "loading"> {
  if (status === "failed") return { variant: "danger", icon: RefreshIcon };
  return { loading: status === "loading" || status === "waiting" };
}
