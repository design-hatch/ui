import { useRouter } from "expo-router";
import { useState } from "react";
import { toast } from "@ui/mobile-soft/toast";
import { HeadsetIcon, MessageSquareTextIcon } from "../../sample-icons";
import { TODAY } from "../../samples/data";
import { useSampleChat } from "../../samples/fake-chat";
import { useSampleForm } from "../../samples/fake-form";
import { wait } from "../../samples/fake-load";
import { useSampleImages } from "../../samples/fake-upload";
import { soon } from "../../soon";
import { type FeedbackForm, FeedbackPage } from "../feedback";
import { HelpCenterPage, type HelpQuestion } from "../help-center";
import type { Screens } from "../names";
import { RateServiceSheet } from "../rate-service-sheet";
import { ChatPage, type ChatPageProps } from "../support-chat";

/** 画板上只写了第一个的回答，后两个是补的 */
const QUESTIONS: readonly HelpQuestion[] = [
  {
    question: "怎么取消报名？",
    answer: "在“我的活动”里打开活动，点“取消报名”。\n开始前 2 小时都可以取消。",
  },
  {
    question: "收不到验证码怎么办？",
    answer: "先看看有没有被当成垃圾短信。\n过 60 秒可以重新获取，还是收不到就找在线客服。",
  },
  {
    question: "怎么换手机号？",
    answer: "在“设置”里打开“账号和安全”，点“手机号”。\n要先验证现在的手机号。",
  },
];

const KINDS = ["功能用不了", "内容有误", "提个建议"];
const BLANK: FeedbackForm = { kind: "功能用不了", detail: "", contact: "" };

export const SUPPORT: Screens<"客服"> = {
  客服_接待前: ({ onBack }) => <Chat start="queued" onBack={onBack} />,
  客服_对话中: ({ onBack }) => <Chat start="chatting" onBack={onBack} />,
  客服_键盘弹起: ({ onBack }) => (
    <Chat start="settled" startWriting initialDraft="谢谢，" onBack={onBack} />
  ),
  客服_结束后评价: ({ onBack }) => <Chat start="ended" onBack={onBack} />,
  客服_帮助中心: ({ onBack }) => {
    const router = useRouter();
    return (
      <Help
        onBack={onBack}
        onChat={() => router.push("/layout/客服_接待前")}
        onFeedback={() => router.push("/layout/客服_意见反馈")}
      />
    );
  },
  客服_意见反馈: ({ onBack }) => <Feedback onBack={onBack} />,
};

export function Chat({
  start,
  ...props
}: Pick<ChatPageProps, "initialDraft" | "startWriting" | "onBack"> & {
  start: Parameters<typeof useSampleChat>[0];
}) {
  const { stage, chat, cancelQueue } = useSampleChat(start);
  const [rating, setRating] = useState(start === "ended");
  const [rated, setRated] = useState(false);

  const notice: ChatPageProps["notice"] =
    stage === "queue"
      ? { text: "前面还有 3 人，约 2 分钟", action: { label: "取消排队", onPress: cancelQueue } }
      : stage !== "ended"
        ? undefined
        : rated
          ? { text: "会话已结束，已评价" }
          : { text: "会话已结束", action: { label: "评价服务", onPress: () => setRating(true) } };

  return (
    <>
      <ChatPage {...props} {...chat} today={TODAY} notice={notice} onMore={soon} onOpen={soon} />
      <RateServiceSheet
        visible={rating}
        tags={["回复很快", "说得清楚", "态度好"]}
        initialRating={{ score: 4, tags: ["回复很快"], note: "" }}
        onClose={() => setRating(false)}
        onSubmit={async () => {
          await wait(1500);
          setRating(false);
          setRated(true);
          toast.success("谢谢你的评价");
          return undefined;
        }}
      />
    </>
  );
}

export function Help({
  onBack,
  onChat,
  onFeedback,
}: {
  onBack: () => void;
  onChat: () => void;
  onFeedback: () => void;
}) {
  return (
    <HelpCenterPage
      questions={QUESTIONS}
      contacts={[
        {
          icon: HeadsetIcon,
          title: "在线客服",
          description: "每天 9:00–21:00",
          onPress: onChat,
        },
        {
          icon: MessageSquareTextIcon,
          title: "意见反馈",
          description: "3 天内回复",
          onPress: onFeedback,
        },
      ]}
      onBack={onBack}
    />
  );
}

export function Feedback({
  onBack,
  send,
}: {
  onBack: () => void;
  /** 怎么提交，不传就假装等一会儿 */
  send?: () => Promise<void>;
}) {
  const [changed, setChanged] = useState(false);
  const images = useSampleImages();
  const { submit, reminder } = useSampleForm({
    changed: changed || images.images.length > 0,
    send,
    success: "已提交，回复会发到“通知”里",
    onBack,
  });
  return (
    <>
      <FeedbackPage
        kinds={KINDS}
        initialForm={BLANK}
        images={images}
        onBack={onBack}
        onFormChange={() => setChanged(true)}
        onSubmit={submit}
      />
      {reminder}
    </>
  );
}
