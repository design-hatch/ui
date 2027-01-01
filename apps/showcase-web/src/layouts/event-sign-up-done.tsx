import { Button } from "@ui/web/button";
import { Card } from "@ui/web/card";
import { PageState } from "@ui/web/page-state";
import { H5Page } from "./h5-page";
import { ShareButton, type ShareButtonProps } from "./share-button";

export type EventSignUpDoneProps = {
  time: string;
  place: string;
  /** 报名的人 */
  name: string;
  /** 几个人来 */
  people: string;
  /** 日历文件的地址，点了由系统加进日历 */
  calendarHref: string;
  share: ShareButtonProps;
};

/** H5 · 结果页 · 成功：把报名信息再列一遍，方便截图保存 */
export const EventSignUpDone = ({
  time,
  place,
  name,
  people,
  calendarHref,
  share,
}: EventSignUpDoneProps) => (
  <H5Page>
    <div className="flex flex-col gap-8 px-4 pt-16 pb-8">
      <PageState type="success" title="报名成功" description="活动前一天会发短信提醒你。" />
      <Card>
        <dl className="flex flex-col gap-4 text-ui-md">
          {[
            ["时间", time],
            ["地点", place],
            ["姓名", name],
            ["人数", `${people} 人`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="shrink-0 text-ui-text-secondary">{label}</dt>
              <dd className="min-w-0 text-right font-medium wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="flex flex-col gap-3">
        <Button href={calendarHref} download>
          加到日历
        </Button>
        <ShareButton {...share} />
      </div>
    </div>
  </H5Page>
);
