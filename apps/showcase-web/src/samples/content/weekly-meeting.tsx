import { Callout } from "@/components/ui/callout";
import { Image } from "@/components/ui/image";
import { Quote } from "@/components/ui/quote";
import opinionNotes from "../../assets/photos/opinion-notes.jpg";
import teamMeeting from "../../assets/photos/team-meeting.jpg";
import type { ArticleData } from "../../layouts/article";

// 文章详情，照抄设计稿 web-layouts.pen
export const WEEKLY_MEETING: ArticleData = {
  title: "把每周例会缩短到 20 分钟的三个做法",
  category: "协作方法",
  author: "林晓",
  date: "2026年12月18日",
  dateTime: "2026-12-18",
  minutes: 6,
  image: (
    <img src={teamMeeting} alt="三个同事站在桌边，一起看一份写好的文档" fetchPriority="high" />
  ),
  toc: [
    { id: "before", label: "会前写清要决定的事" },
    { id: "conclusion-first", label: "先写结论", level: 3 },
    { id: "during", label: "会上只谈有分歧的" },
    { id: "after", label: "散会前定下待办" },
  ],
  body: (
    <>
      <p>
        我们统计过自己的例会：一小时里有四十分钟在轮流报进度，真正需要一起决定的事，常常留到最后五分钟匆匆带过。
      </p>
      <h2 id="before">会前写清要决定的事</h2>
      <p>
        开会前一天，发起人在文档里写三样东西：这次要定什么、有哪几种选择、自己倾向哪一种。没有写的议题，不上会。
      </p>
      <h3 id="conclusion-first">先写结论</h3>
      <p>把结论放在第一行，理由放在后面。看的人十秒钟就知道该同意还是该反对。</p>
      <Quote source="周宁，项目经理">
        会议最大的成本不是时间，而是散会以后没人记得刚才决定了什么。
      </Quote>
      <h2 id="during">会上只谈有分歧的</h2>
      <p>
        没有人反对的事，在文档里点一下确认就算通过。会上只打开有不同意见的那几条，一条不超过五分钟。
      </p>
      <Image caption="会前先贴出来：左边是议题，右边是每个人的意见">
        <img
          src={opinionNotes}
          alt="墙上贴着四张议题纸，每张旁边有一排彩色便签，有人正在贴上新的一张"
          loading="lazy"
        />
      </Image>
      <h2 id="after">散会前定下待办</h2>
      <ul>
        <li>每件事只写一个负责人，不写“大家一起”。</li>
        <li>写明日期，不写“尽快”。</li>
        <li>没定下来的事也记一笔，写清楚下次由谁先提。</li>
      </ul>
      <Callout tone="success" title="可以直接用的模板">
        新建文档时选“例会”，上面这些格子已经准备好了。
      </Callout>
    </>
  ),
};
