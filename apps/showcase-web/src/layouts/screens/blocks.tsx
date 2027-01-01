import { Play } from "lucide-react";
import type { ReactNode } from "react";
import { LogoWall } from "../../components/logo-wall";
import homeDesk from "../../assets/photos/home-desk.jpg";
import teamTable from "../../assets/photos/team-table.jpg";
import { EditingScene, HeroCards, Mockup } from "../../samples/app-preview";
import { CASE_VOICES, CASES } from "../../samples/blocks";
import { FEATURED_VOICE, FEATURES, LOGOS, QUESTIONS, STATS, STEPS } from "../../samples/home";
import { CLOSING, START, TRIAL } from "../../samples/site";
import { CallToAction } from "../blocks/call-to-action";
import { Cases } from "../blocks/cases";
import { FeatureGrid, FeatureSplit } from "../blocks/features";
import { HeroCentered, HeroImage, HeroSplit } from "../blocks/hero";
import { Questions } from "../blocks/questions";
import { Stats } from "../blocks/stats";
import { Steps } from "../blocks/steps";
import { Voices } from "../blocks/voices";
import { HOME_TITLE, HomeHero } from "../home";
import type { Screens } from "../names";
import { SitePage } from "../site-page";

const TEXTS = {
  title: (
    <>
      让团队的事
      <br />
      一次说清楚
    </>
  ),
  description: "讨论、决定和待办都在同一份文档里，没参加会议的人也能跟上进度。",
  primary: START,
  note: TRIAL,
};
const INTRO = { label: "看 2 分钟介绍", href: "/video", icon: <Play /> };

/** 单独看一个区块，没有导航和页脚 */
const alone = (name: string, block: ReactNode) => () => (
  <main>
    <h1 className="sr-only">区块：{name}</h1>
    {block}
  </main>
);

/** 首屏和区块，单独看一块 */
export const BLOCKS = {
  首屏_居中: () => (
    <SitePage footer={null}>
      <HeroCentered {...TEXTS} roomy title={HOME_TITLE} secondary={INTRO}>
        <div className="w-full">
          <LogoWall description="这些团队每天都在用" logos={LOGOS} />
        </div>
      </HeroCentered>
    </SitePage>
  ),
  首屏_左右图文: () => (
    <SitePage footer={null}>
      <HeroSplit {...TEXTS} secondary={INTRO}>
        <img
          src={homeDesk}
          alt="窗边的书桌，桌上放着咖啡和打开的本子"
          className="max-ui-tablet:object-[5%]"
        />
        <Mockup label="示意图：今天的三件待办，林晓和许然正在编辑">
          <HeroCards />
        </Mockup>
      </HeroSplit>
    </SitePage>
  ),
  首屏_全幅影像: () => (
    <SitePage header={{ tone: "media" }} footer={null}>
      <HeroImage
        {...TEXTS}
        image={
          <img
            src={teamTable}
            alt="四个同事围着会议桌聊天"
            className="max-ui-tablet:object-[58%]"
          />
        }
      />
    </SitePage>
  ),
  首屏_产品截图: () => (
    <SitePage footer={null}>
      <HomeHero />
    </SitePage>
  ),
  "区块_功能介绍 · 卡片": alone(
    "功能介绍 · 卡片",
    <FeatureGrid
      title="一份文档，从讨论到完成"
      description="不用在聊天、表格和日历之间来回切换。"
      items={FEATURES}
    />,
  ),
  "区块_功能介绍 · 左右图文": alone(
    "功能介绍 · 左右图文",
    <FeatureSplit
      title="改动实时同步，不用传文件"
      description="谁在改、改了哪里，光标旁边就能看到。断网时先存在本机，联网后自动合并。"
      points={["历史版本随时找回", "评论直接写在原文旁边", "外部访客只看到分享的部分"]}
      link={{ label: "了解一起编辑", href: "/features#editing" }}
    >
      <Mockup label="示意图：文档旁边有一条刚写下的评论" className="flex w-full justify-center">
        <EditingScene />
      </Mockup>
    </FeatureSplit>,
  ),
  区块_流程步骤: alone(
    "流程步骤",
    <Steps title="三步开始用" description="不需要安装，也不需要培训。" steps={STEPS} />,
  ),
  区块_数据: alone(
    "数据",
    <Stats title="团队用起来之后" description="来自 2026 年全年的使用记录。" items={STATS} />,
  ),
  区块_案例: alone(
    "案例",
    <Cases
      title="他们是怎么用的"
      description="按行业挑一个和你接近的看看。"
      items={CASES}
      more={{ label: "查看全部案例", href: "/cases" }}
    />,
  ),
  区块_评价: alone(
    "评价",
    <Voices title="用过的人怎么说" featured={FEATURED_VOICE} items={CASE_VOICES} />,
  ),
  区块_常见问题: alone(
    "常见问题",
    <Questions
      title="常见问题"
      items={QUESTIONS}
      contact={{ label: "联系我们", href: "/contact" }}
    />,
  ),
  区块_行动引导: alone("行动引导", <CallToAction {...CLOSING} joined={false} />),
} satisfies Screens;
