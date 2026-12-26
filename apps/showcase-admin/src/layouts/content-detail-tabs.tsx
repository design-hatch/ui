import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import type { ContentDetailProps } from "./content-detail";
import { DetailAccess } from "./detail-access";
import { AttachmentsCard, BasicCard, ExpensesCard } from "./detail-cards";
import { type DetailMember, DetailMembers, type Person, useDetailMembers } from "./detail-members";
import { DetailPage } from "./detail-page";
import { DetailRecords } from "./detail-records";
import { useContentDetail } from "./use-content-detail";
import { useScreen } from "./use-screen";

export type DetailTab = "basic" | "members" | "access" | "records";
const ALL: readonly DetailTab[] = ["basic", "members", "access", "records"];

/** 详情分成几块、每块都不短时用。换标签时页面停在原位，成员的条件和写了一半的评论也都留着 */
export function ContentDetailTabs({
  detail: initial,
  members: firstMembers,
  people,
  tabs = ALL,
  brief,
  tab: firstTab = "basic",
  onTabChange,
  onBack,
  ...options
}: ContentDetailProps & {
  members: readonly DetailMember[];
  /** 能加进来的人 */
  people: readonly Person[];
  /** 有哪几个标签，不传就是全部 */
  tabs?: readonly DetailTab[];
  /** 基本信息只写最要紧的六项 */
  brief?: boolean;
  /** 打开时停在哪个标签，一般从网址里读 */
  tab?: DetailTab;
  /** 换了标签。写进网址，刷新后还停在这里 */
  onTabChange?: (tab: DetailTab) => void;
}) {
  const detail = useContentDetail(initial, options);
  const members = useDetailMembers(firstMembers);
  const [tab, setTab] = useState(firstTab);
  const screen = useScreen();

  return (
    <DetailPage detail={detail} onBack={onBack}>
      <Tabs
        label={`${detail.content.name}的内容`}
        items={(
          [
            { value: "basic", label: "基本信息" },
            { value: "members", label: "成员", count: members.members.length },
            { value: "access", label: "权限" },
            { value: "records", label: "操作记录" },
          ] as const
        ).filter(({ value }) => tabs.includes(value))}
        value={tab}
        onValueChange={(next) => {
          setTab(next);
          onTabChange?.(next);
        }}
      >
        <div className="flex flex-col gap-4 pt-4 max-md:gap-3 max-md:pt-3">
          {tab === "basic" ? (
            <>
              <BasicCard detail={detail} titled={screen !== "phone"} brief={brief} />
              <ExpensesCard detail={detail} />
              <AttachmentsCard detail={detail} />
            </>
          ) : tab === "members" ? (
            <DetailMembers model={members} people={people} today={options.now.slice(0, 10)} />
          ) : tab === "access" ? (
            <DetailAccess detail={detail} />
          ) : (
            <Card>
              <DetailRecords detail={detail} />
            </Card>
          )}
        </div>
      </Tabs>
    </DetailPage>
  );
}
