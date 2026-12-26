import type { ContentCardProps } from "@/components/ui/content-card";
import { Image } from "@/components/ui/image";
import classroom from "../assets/photos/classroom.jpg";
import studio from "../assets/photos/design-studio.jpg";
import shop from "../assets/photos/shop-opening.jpg";
import type { Voice } from "../layouts/blocks/voices";
import { VOICES } from "./home";

// 首屏和区块各屏的内容，照抄设计稿 web-layouts.pen。和首页一样的直接用 home.tsx 里的
const photo = (src: string) => (
  <Image ratio="fill">
    <img src={src} alt="" />
  </Image>
);

export const CASES: ContentCardProps[] = [
  {
    href: "/cases/design-studio",
    tag: "设计",
    title: "每周少开 3 小时会",
    description: "一家 20 人的设计工作室，把评审搬到文档里，会上只讨论有分歧的部分。",
    author: "何静",
    meta: "设计团队负责人",
    image: photo(studio),
  },
  {
    href: "/cases/school",
    tag: "教育",
    title: "备课资料不再重复做",
    description: "四个校区共用一套课件，改一次，所有老师都能看到最新的版本。",
    author: "唐悦",
    meta: "教学主任",
    image: photo(classroom),
  },
  {
    href: "/cases/shop",
    tag: "零售",
    title: "新店开业快了一周",
    description: "开店清单按日期分给每个人，延期的事当天就能看到，不用挨个打电话去问。",
    author: "陆远",
    meta: "运营总监",
    image: photo(shop),
  },
];

/** 和首页的评价是同样的话，这一屏在设计稿里换了名字，和案例里的人对得上 */
export const CASE_VOICES: Voice[] = ["何静", "唐悦", "江宁"].flatMap((name, index) => {
  const voice = VOICES[index];
  return voice ? { ...voice, name } : [];
});
