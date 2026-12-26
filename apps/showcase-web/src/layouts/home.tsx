import { Play } from "lucide-react";
import { AnnouncementBar } from "@/components/ui/announcement-bar";
import { DeviceFrame } from "@/components/ui/device-frame";
import { LogoWall } from "@/components/ui/logo-wall";
import { SectionHeading } from "@/components/ui/section-heading";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { StatHighlights } from "@/components/ui/stat-highlights";
import { StepCards } from "@/components/ui/step-cards";
import {
  BrowserPreview,
  EditingScene,
  Mockup,
  PhonePreview,
  ProgressScene,
} from "../samples/app-preview";
import { FEATURED_VOICE, FEATURES, LOGOS, QUESTIONS, STATS, STEPS, VOICES } from "../samples/home";
import { START, TRIAL } from "../samples/site";
import { CallToAction } from "./blocks/call-to-action";
import { FeatureGrid, FeatureSplit } from "./blocks/features";
import { HeroCentered } from "./blocks/hero";
import { Questions } from "./blocks/questions";
import { Voices } from "./blocks/voices";
import { Panel, Section } from "./section";
import { SitePage } from "./site-page";

/** 首页的首屏。手机上换成手机的截图，主标题在逗号处断成两行 */
export const HomeHero = () => (
  <HeroCentered
    title={
      <>
        让团队的事<span className="max-ui-tablet:hidden">，</span>
        <br className="ui-tablet:hidden" />
        一次说清楚
      </>
    }
    description="讨论、决定和待办都在同一份文档里，没参加会议的人也能跟上进度。"
    primary={START}
    secondary={{ label: "看 2 分钟介绍", href: "/video", icon: <Play /> }}
    note={TRIAL}
  >
    <Mockup label="产品截图：手机上看今天和明天的安排" className="ui-tablet:hidden">
      <DeviceFrame type="phone">
        <PhonePreview />
      </DeviceFrame>
    </Mockup>
    <Mockup
      label="产品截图：三个人在同一份会议文档里写待办和决定"
      className="w-full max-w-280 max-ui-tablet:hidden"
    >
      <DeviceFrame className="h-141">
        <BrowserPreview />
      </DeviceFrame>
    </Mockup>
  </HeroCentered>
);

/** 官网 · 首页：公告条、首屏、合作标志，再依次讲功能、步骤、数据、评价、常见问题，最后用行动引导收尾 */
export function Home({ header }: { header?: Partial<SiteHeaderProps> }) {
  return (
    <SitePage
      header={header}
      announcement={
        <AnnouncementBar
          link={{ label: "查看详情", href: "/sale" }}
          shortText="年末活动进行中，年付立减 20%"
        >
          年末活动进行中，12月31日前按年付费立减 20%
        </AnnouncementBar>
      }
    >
      <HomeHero />
      <Section joined label="正在使用的团队">
        <div className="w-full">
          <LogoWall description="这些团队每天都在用" logos={LOGOS} />
        </div>
      </Section>
      <FeatureGrid
        joined
        title="一份文档，从讨论到完成"
        description="不用在聊天、表格和日历之间来回切换。"
        items={FEATURES}
      />
      <FeatureSplit
        title="改动实时同步，不用传文件"
        description="谁在改、改了哪里，光标旁边就能看到。断网时先存在本机，联网后自动合并。"
        points={["历史版本随时找回", "评论直接写在原文旁边", "外部访客只看到分享的部分"]}
        link={{ label: "了解一起编辑", href: "/features#editing" }}
      >
        <Mockup label="示意图：文档旁边有一条刚写下的评论" className="flex w-full justify-center">
          <EditingScene />
        </Mockup>
      </FeatureSplit>
      <FeatureSplit
        imageFirst
        title="每件事谁在做，一眼看清"
        description="待办自动归到负责的人，临近截止时提醒一次，不反复打扰。"
        points={["按人、按项目、按日期三种看法", "延期的事排在最前面", "每周一自动发一份小结"]}
        link={{ label: "了解项目进度", href: "/features#progress" }}
      >
        <Mockup
          label="示意图：三件事分别是已完成、进行中和明天到期"
          className="flex w-full justify-center"
        >
          <ProgressScene />
        </Mockup>
      </FeatureSplit>
      <Section>
        <SectionHeading title="三步开始用" description="不需要安装，也不需要培训。" />
        <Panel className="px-5 pt-6 ui-tablet:p-10 ui-desktop:p-12">
          <StepCards steps={STEPS} />
        </Panel>
      </Section>
      <Section>
        <SectionHeading title="团队用起来之后" description="来自 2026 年全年的使用记录。" />
        <div className="w-full">
          <StatHighlights items={STATS} />
        </div>
      </Section>
      <Voices title="用过的人怎么说" featured={FEATURED_VOICE} items={VOICES} />
      <Questions
        title="常见问题"
        items={QUESTIONS}
        contact={{ label: "联系我们", href: "/contact" }}
      />
      <CallToAction
        title={
          <>
            今天就把下一次
            <br className="ui-tablet:hidden" />
            会议写成文档
          </>
        }
        description={`${TRIAL}。`}
        action={START}
      />
    </SitePage>
  );
}
