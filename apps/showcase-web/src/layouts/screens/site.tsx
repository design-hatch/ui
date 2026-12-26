import { INTRO, JOBS, STORY, TEAM, TEAM_PHOTO, VALUES } from "../../samples/official/about";
import { REPLY_TIME, sendContact, TEAM_SIZES, WAYS } from "../../samples/official/contact";
import {
  BENEFITS,
  DOWNLOAD_QR,
  DOWNLOAD_QUESTIONS,
  DOWNLOAD_SCREEN,
  INSTALLERS,
  systemOf,
} from "../../samples/official/download";
import { MAIN_FEATURES, OTHER_FEATURES } from "../../samples/official/features";
import { PRICING_PERIODS } from "../../samples/official/pricing";
import { QUESTIONS } from "../../samples/home";
import { COMPARE } from "../../samples/pricing";
import { CLOSING, entriesAt } from "../../samples/site";
import { About } from "../about";
import { Contact } from "../contact";
import { Download } from "../download";
import { Features } from "../features";
import type { Screens } from "../names";
import { Pricing } from "../pricing";

const CONTACT = { label: "联系我们", href: "/contact" };

/** 官网。首页在 responsive.tsx */
export const SITE = {
  官网_功能: () => (
    <Features
      header={{ entries: entriesAt("产品") }}
      main={MAIN_FEATURES}
      others={OTHER_FEATURES}
      action={CLOSING}
    />
  ),
  官网_价格: () => (
    <Pricing
      header={{ entries: entriesAt("价格") }}
      periods={PRICING_PERIODS}
      defaultPeriod="year"
      note="价格已含税，可以开发票。教育和公益组织半价。"
      compare={COMPARE}
      questions={QUESTIONS}
      contact={CONTACT}
      action={CLOSING}
    />
  ),
  官网_关于: () => (
    <About
      header={{ entries: entriesAt("关于") }}
      description={INTRO}
      photo={TEAM_PHOTO}
      story={STORY}
      values={VALUES}
      team={TEAM}
      jobs={JOBS}
    />
  ),
  官网_联系: () => (
    <Contact
      description={`写下你的情况，我们在${REPLY_TIME}回复。只是想问个问题也没关系。`}
      ways={WAYS}
      form={{
        sizes: TEAM_SIZES,
        privacyHref: "/layout/法律_隐私政策",
        replyTime: REPLY_TIME,
        onSend: sendContact,
      }}
      questions={QUESTIONS}
    />
  ),
  官网_下载: () => (
    <Download
      installers={INSTALLERS}
      system={typeof navigator === "undefined" ? undefined : systemOf(navigator.userAgent)}
      qrCode={DOWNLOAD_QR}
      version={{ label: "版本 3.2，12 月 18 日更新", href: "/changelog" }}
      screenshot={DOWNLOAD_SCREEN}
      benefits={BENEFITS}
      questions={DOWNLOAD_QUESTIONS}
      contact={CONTACT}
    />
  ),
} satisfies Screens;
