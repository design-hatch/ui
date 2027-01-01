import type { ReactNode } from "react";
import { Avatar } from "../display/avatar.tsx";

export type TeamMemberProps = {
  name: string;
  /** 职位，例如“产品设计” */
  role: string;
} & (
  | {
      variant?: "photo";
      /**
       * 写好的照片，例如 <img src="…" alt="" />，会裁成方形铺满。姓名写在下面，alt 留空就好。
       * 照片可能加载失败时包一层 <Image ratio="fill">，加载中有占位，失败了会写明，不露出裂图
       */
      image: ReactNode;
    }
  | {
      /** 没有照片时用，有底，姓名居中 */
      variant: "avatar";
      /** 头像的地址，不写时用姓名的第一个字 */
      avatar?: string;
    }
);

/**
 * 团队成员 TeamMember：用在“关于”页。宽度跟着外面的格子，手机上两个一排，桌面四个一排。
 * 照片用同样的角度、光线和裁切。有人没有照片时，一组全部换成头像，不要混着放
 */
export function TeamMember(props: TeamMemberProps) {
  const { name, role } = props;
  const text = (
    <figcaption className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
      <span className="text-ui-xl font-ui-semibold text-ui-text-primary">{name}</span>
      <span className="text-ui-md text-ui-text-secondary">{role}</span>
    </figcaption>
  );
  if (props.variant === "avatar")
    return (
      <figure className="flex min-w-0 flex-col items-center gap-4 rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-6 text-center text-balance shadow-ui-sm forced-colors:border">
        <Avatar name={name} src={props.avatar} size="xl" />
        {text}
      </figure>
    );
  return (
    <figure className="flex min-w-0 flex-col gap-4">
      {/* 高对比度下 Image 没加载出来时会描边，圆角要和外面一样，不然四个角的边会被裁断 */}
      <div className="relative aspect-square overflow-hidden rounded-ui-3xl bg-ui-bg-sunken *:size-full *:object-cover forced-colors:[&_div]:rounded-ui-3xl">
        {props.image}
      </div>
      {text}
    </figure>
  );
}
