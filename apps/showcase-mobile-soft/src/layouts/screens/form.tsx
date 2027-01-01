import { useState } from "react";
import type { UploadFile } from "../../components/file-upload";
import type { UploadImage } from "../../components/image-upload";
import { SheetIcon } from "../../sample-icons";
import { ACTIVITY, NEW_FORM, TODAY } from "../../samples/data";
import { useSampleForm } from "../../samples/fake-form";
import { useSampleFiles, useSampleImages } from "../../samples/fake-upload";
import { soon } from "../../soon";
import { AttachmentsPage } from "../attachments";
import type { Screens } from "../names";
import { type PublishForm, PublishPage, type PublishPageProps } from "../publish";
import { SignUpPage, type SignUpPageProps } from "../sign-up";

const FILLED = { ...NEW_FORM, phone: "13800000000", experience: "走过一两次" };

/** 还没动过的发布表单：时间和人数有默认的 */
const BLANK: PublishForm = {
  title: "",
  time: new Date(2026, 11, 26, 8, 30),
  place: "",
  limit: 12,
  intro: "",
};
const PLACES = ["滨江公园东门", "滨江公园南门", "体育馆西门"];

const IMAGES: readonly UploadImage[] = [
  { id: "1", source: require("../../../assets/photos/weekend-market.jpg"), state: "done" },
  { id: "2", source: require("../../../assets/photos/friends-back.jpg"), state: "done" },
  {
    id: "3",
    source: require("../../../assets/photos/riverside.jpg"),
    state: "uploading",
    progress: 60,
  },
  { id: "4", source: require("../../../assets/photos/fallen-leaves.jpg"), state: "waiting" },
];
const FILES: readonly UploadFile[] = [
  {
    id: "1",
    name: "预算表.xlsx",
    size: 2_400_000,
    icon: SheetIcon,
    state: "uploading",
    progress: 60,
  },
];

export const FORM: Screens<"表单"> = {
  表单_单页: ({ onBack }) => <Publish onBack={onBack} />,
  表单_键盘弹起: ({ onBack }) => (
    <Publish
      startWriting
      onBack={onBack}
      initialForm={{
        ...BLANK,
        title: ACTIVITY.title,
        place: ACTIVITY.place,
        intro: "沿着江边走到青山脚下，",
      }}
    />
  ),
  表单_选择时间: ({ onBack }) => <Publish startPicking onBack={onBack} />,
  表单_上传中: ({ onBack }) => <Attachments onBack={onBack} />,
  表单_校验出错: ({ onBack }) => (
    <Publish
      startChecked
      onBack={onBack}
      initialForm={{ ...BLANK, intro: "沿着江边走到青山脚下，路面平坦，第一次参加也没问题。" }}
    />
  ),
  "表单_分步 · 选日期": ({ onBack }) => <SignUp onBack={onBack} />,
  "表单_分步 · 填写": ({ onBack }) => (
    <SignUp onBack={onBack} initialStep={1} initialForm={{ ...FILLED, phone: "" }} />
  ),
  "表单_分步 · 确认": ({ onBack }) => <SignUp onBack={onBack} initialStep={2} />,
  "表单_分步 · 提交中": ({ onBack }) => (
    <SignUp onBack={onBack} initialStep={2} initialStatus="loading" />
  ),
  "表单_分步 · 没提交成功": ({ onBack }) => (
    <SignUp onBack={onBack} initialStep={2} initialStatus="failed" />
  ),
  表单_离开提醒: ({ onBack }) => (
    <Publish startAsking onBack={onBack} initialForm={{ ...BLANK, title: ACTIVITY.title }} />
  ),
};

function Publish({
  initialForm = BLANK,
  startAsking,
  onBack,
  ...start
}: Partial<
  Pick<PublishPageProps, "initialForm" | "startPicking" | "startWriting" | "startChecked">
> &
  Pick<PublishPageProps, "onBack"> & { startAsking?: boolean }) {
  // 打开时就填了内容的，返回前也要问
  const [changed, setChanged] = useState(initialForm !== BLANK);
  const images = useSampleImages();
  const { submit, reminder } = useSampleForm({
    changed: changed || images.images.length > 0,
    startAsking,
    failFirst: true,
    success: "活动已发布",
    onBack,
  });
  return (
    <>
      <PublishPage
        {...start}
        today={TODAY}
        places={PLACES}
        initialForm={initialForm}
        images={images}
        onBack={onBack}
        onFormChange={() => setChanged(true)}
        onSubmit={submit}
      />
      {reminder}
    </>
  );
}

function Attachments({ onBack }: { onBack: () => void }) {
  const images = useSampleImages(IMAGES);
  const files = useSampleFiles(FILES);
  const { submit, reminder } = useSampleForm({
    changed: images.images.length + files.files.length > 0,
    success: "附件已提交",
    onBack,
  });
  return (
    <>
      <AttachmentsPage images={images} files={files} onBack={onBack} onSubmit={submit} />
      {reminder}
    </>
  );
}

function SignUp(
  props: Pick<SignUpPageProps, "onBack"> &
    Partial<Pick<SignUpPageProps, "initialForm" | "initialStep" | "initialStatus">>,
) {
  return (
    <SignUpPage
      activity={ACTIVITY}
      today={TODAY}
      initialForm={FILLED}
      {...props}
      // 这里不接着往下走，点提交就看带原因的样子
      onSubmit={async () => ({
        title: "这里提交不了",
        message: "回到目录，在“应用”里打开示例应用，可以报名成功。",
      })}
      onViewActivity={soon}
    />
  );
}
