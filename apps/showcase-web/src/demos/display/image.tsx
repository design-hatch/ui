import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import homeDesk from "../../assets/photos/home-desk.jpg";
import laptopCharts from "../../assets/photos/laptop-charts.jpg";
import teamMeeting from "../../assets/photos/team-meeting.jpg";

const RATIOS = ["16:9", "4:3", "1:1"] as const;
const PHOTOS = [
  { src: homeDesk, alt: "窗边的木头书桌" },
  { src: "/没有这张图.jpg", alt: "一张打不开的图" },
  { src: laptopCharts, alt: "笔记本电脑上的几张图表" },
];

export function ImageDemo() {
  const [shown, setShown] = useState(0);
  const photo = PHOTOS[shown % PHOTOS.length];
  return (
    <div className="flex flex-col gap-8">
      {RATIOS.map((ratio) => (
        <div key={ratio} className="flex flex-wrap items-start gap-6">
          {[
            <img key="loaded" src={homeDesk} alt="窗边的木头书桌" />,
            null,
            <img key="failed" src="/没有这张图.jpg" alt="窗边的木头书桌" />,
          ].map((image, index) => (
            <Image
              key={index}
              ratio={ratio}
              caption="图注：说明拍摄时间或来源"
              className={ratio === "1:1" ? "max-w-67.5" : "max-w-90"}
            >
              {image}
            </Image>
          ))}
        </div>
      ))}
      <Image ratio="fill" className="h-50 ui-tablet:h-130">
        <img src={teamMeeting} alt="三个人站在桌边看同一份文件" />
      </Image>
      <div className="flex max-w-90 flex-col items-start gap-4">
        <Image ratio="4:3" caption={`换地址：${photo?.alt}`}>
          <img src={photo?.src} alt={photo?.alt} />
        </Image>
        <Button variant="elevated" size="md" onClick={() => setShown(shown + 1)}>
          换一张
        </Button>
      </div>
    </div>
  );
}
