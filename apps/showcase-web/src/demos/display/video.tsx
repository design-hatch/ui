import type { ReactNode } from "react";
import { Video } from "@/components/ui/video";
import laptopCharts from "../../assets/photos/laptop-charts.jpg";
import teamMeeting from "../../assets/photos/team-meeting.jpg";
import english from "../../assets/videos/notes.en.vtt";
import notes from "../../assets/videos/notes.mp4";
import chinese from "../../assets/videos/notes.zh-CN.vtt";

const CAPTIONS = [
  { src: chinese, lang: "zh-CN", label: "简体中文" },
  { src: english, lang: "en", label: "English" },
];

const Part = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex w-full max-w-120 flex-col gap-2">
    <span className="text-ui-sm text-ui-text-secondary">{label}</span>
    {children}
  </div>
);

export function VideoDemo() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <Part label="点了才加载，带两种字幕">
        <Video
          src={notes}
          title="开会前写清要讨论的事"
          poster={<img src={teamMeeting} alt="" />}
          captions={CAPTIONS}
          duration={12}
        />
      </Part>
      <Part label="地址打不开，点了以后出错，能重试">
        <Video
          src="/没有这个视频.mp4"
          title="一个打不开的视频"
          poster={<img src={laptopCharts} alt="" />}
          captions={[]}
          duration={108}
        />
      </Part>
      <Part label="不知道时长">
        <Video
          src={notes}
          title="不知道时长的视频"
          poster={<img src={laptopCharts} alt="" />}
          captions={CAPTIONS}
        />
      </Part>
    </div>
  );
}
