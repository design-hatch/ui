import type { ReactNode } from "react";
import { Carousel } from "@/components/ui/carousel";
import { NavLink } from "@/components/ui/nav-link";
import designStudio from "../../assets/photos/design-studio.jpg";
import homeDesk from "../../assets/photos/home-desk.jpg";
import laptopCharts from "../../assets/photos/laptop-charts.jpg";
import teamMeeting from "../../assets/photos/team-meeting.jpg";

const PHOTOS = [
  { src: teamMeeting, alt: "三个人站在桌边看同一份文件" },
  { src: laptopCharts, alt: "笔记本电脑上的几张图表" },
  { src: homeDesk, alt: "窗边的木头书桌" },
  { src: designStudio, alt: "工作台上的布料样品和草图" },
];

const Part = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-3">
    <span className="text-ui-sm text-ui-text-secondary">{label}</span>
    {children}
  </div>
);

export function CarouselDemo() {
  return (
    <div className="flex max-w-240 flex-col gap-12">
      <Part label="自己翻">
        <Carousel label="办公场景">
          {PHOTOS.map(({ src, alt }) => (
            <img key={src} src={src} alt={alt} />
          ))}
        </Carousel>
      </Part>
      <Part label="自动播放，每张是一个链接">
        <Carousel label="客户案例" autoPlay>
          {PHOTOS.map(({ src, alt }) => (
            <NavLink key={src} href="#carousel">
              <img src={src} alt={alt} className="size-full object-cover" />
            </NavLink>
          ))}
        </Carousel>
      </Part>
      <Part label="只有一张，没有箭头和圆点">
        <Carousel label="一张图">
          <img src={homeDesk} alt="窗边的木头书桌" />
        </Carousel>
      </Part>
    </div>
  );
}
