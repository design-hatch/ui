import type { ReactNode } from "react";
import { PageState } from "@/components/ui/page-state";
import { H5Middle } from "./h5-page";

/** H5 · 活动页 · 已结束：活动过后还有人从旧的分享里点进来 */
export const EventEnded = ({
  illustration,
  moreHref,
}: {
  illustration: ReactNode;
  moreHref: string;
}) => (
  <H5Middle>
    <PageState
      type="ended"
      illustration={illustration}
      title="活动已经结束了"
      description="感谢关注，下一次活动会在这里公布。"
      primary={{ label: "看看其他活动", href: moreHref }}
    />
  </H5Middle>
);
