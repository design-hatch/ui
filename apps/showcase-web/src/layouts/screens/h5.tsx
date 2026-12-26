import expired from "../../assets/illustrations/expired.png";
import { OPEN_DAY, SIGN_UP } from "../../samples/h5/open-day";
import { SHARED_DOC } from "../../samples/h5/shared-doc";
import { Event } from "../event";
import type { EventSignUpData } from "../event-check";
import { EventEnded } from "../event-ended";
import { EventSignUp } from "../event-sign-up";
import { EventSignUpDone } from "../event-sign-up-done";
import { EventSignUpFailed } from "../event-sign-up-failed";
import type { Screens } from "../names";
import { SharedDoc } from "../shared-doc";
import { useGo, wait } from "./use-go";

/** 尾号 0001 是报过名的，0002 一直交不上去，看两种没成功的样子 */
const send = async ({ phone }: EventSignUpData) => {
  await wait();
  if (phone.endsWith("0002")) throw new Error("没连上");
  if (phone.endsWith("0001")) return { phone: "这个手机号报过名了" };
};

function FailedScreen() {
  const go = useGo();
  return (
    <EventSignUpFailed
      onRetry={async () => {
        await wait();
        go("H5_结果页 · 成功");
      }}
      onEdit={() => go("H5_表单收集")}
    />
  );
}

/** 活动、分享和报名，都只有手机一种排法 */
export const H5 = {
  H5_活动页: () => <Event {...OPEN_DAY} />,
  "H5_活动页 · 已结束": () => (
    <EventEnded illustration={<img src={expired} alt="" />} moreHref="/open-day" />
  ),
  H5_分享落地页: () => <SharedDoc {...SHARED_DOC} />,
  "H5_分享落地页 · 引导转发": () => <SharedDoc {...SHARED_DOC} shareGuide />,
  H5_表单收集: () => <EventSignUp {...SIGN_UP} onSend={send} />,
  "H5_表单收集 · 有错误": () => (
    <EventSignUp
      {...SIGN_UP}
      draft={{ name: "周宁", phone: "138 0000 000" }}
      errors={{ phone: "少了一位，请检查一下", agreed: "请先阅读并同意隐私政策" }}
      onSend={send}
    />
  ),
  "H5_结果页 · 成功": () => <EventSignUpDone {...SIGN_UP.done} name="周宁" people="1" />,
  "H5_结果页 · 失败": () => <FailedScreen />,
} satisfies Screens;
