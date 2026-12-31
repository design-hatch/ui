import { useState } from "react";
import { Keyboard, View } from "react-native";
import { formatDay } from "@ui/base-native/date";
import { ImageUpload, type ImageUploadProps } from "@ui/mobile-soft/image-upload";
import { Picker } from "@ui/mobile-soft/picker";
import { SelectField } from "@ui/mobile-soft/select-field";
import { Stepper } from "@ui/mobile-soft/stepper";
import { Text } from "@ui/mobile-soft/text";
import { TextArea } from "@ui/mobile-soft/text-area";
import { TextField } from "@ui/mobile-soft/text-field";
import { FormField, FormPage, uploadError } from "./form-page";
import { formatClock } from "./format-clock";
import type { SubmitResult } from "./use-submit";

export type PublishForm = {
  title: string;
  /** 没选就不传 */
  time?: Date;
  /** 没选是空字符串 */
  place: string;
  /** 人数上限，包括自己 */
  limit: number;
  intro: string;
};

/** 选好的图片和各自的进度。选图和上传都由外面做 */
export type PublishImages = Pick<ImageUploadProps, "images" | "onAdd" | "onRemove" | "onRetry">;

/** 12月26日 周六 08:30 */
const formatTime = (time: Date, today: Date) => `${formatDay(time, today)} ${formatClock(time)}`;

const check = ({ title, time, place }: PublishForm, { images }: PublishImages) => ({
  title: title.trim() === "" ? "请填写活动名称" : undefined,
  time: time === undefined ? "请选择时间" : undefined,
  place: place === "" ? "请选择集合地点" : undefined,
  images: uploadError(images),
});

export type PublishPageProps = {
  /** 能选的时间从这一天开始 */
  today: Date;
  /** 能选的集合地点 */
  places: readonly string[];
  /** 打开时填好的内容，例如默认的时间和人数 */
  initialForm: PublishForm;
  images: PublishImages;
  /** 打开时就在选时间 */
  startPicking?: boolean;
  /** 打开时就在写活动介绍，键盘是弹出来的 */
  startWriting?: boolean;
  /** 打开时就已经检查过，没填好的都标出来 */
  startChecked?: boolean;
  onBack: () => void;
  /** 改过任何一项就通知，离开前要不要先问一声由外面决定 */
  onFormChange?: (form: PublishForm) => void;
  onSubmit: (form: PublishForm) => SubmitResult;
};

/** 设计稿“表单”：单页、键盘弹起、选择时间、校验出错、离开提醒 */
export function PublishPage({
  today,
  places,
  initialForm,
  images,
  startPicking = false,
  startWriting = false,
  startChecked,
  onBack,
  onFormChange,
  onSubmit,
}: PublishPageProps) {
  const [form, setForm] = useState(initialForm);
  const [picking, setPicking] = useState<"time" | "place" | undefined>(
    startPicking ? "time" : undefined,
  );
  const change = (patch: Partial<PublishForm>) => {
    const next = { ...form, ...patch };
    setForm(next);
    onFormChange?.(next);
  };
  const pick = (what: "time" | "place") => {
    Keyboard.dismiss();
    setPicking(what);
  };
  return (
    <>
      <FormPage
        title="发布活动"
        action="发布"
        errors={check(form, images)}
        uploads={images.images}
        startChecked={startChecked}
        onBack={onBack}
        onSubmit={() => onSubmit(form)}
      >
        {(shown) => (
          <>
            <FormField name="title">
              <TextField
                label="活动名称"
                requirement="必填"
                placeholder="一句话说清楚做什么"
                value={form.title}
                onChangeText={(title) => change({ title })}
                error={shown.title}
                returnKeyType="done"
              />
            </FormField>
            <FormField name="time">
              <SelectField
                label="时间"
                requirement="必填"
                value={form.time ? formatTime(form.time, today) : ""}
                error={shown.time}
                open={picking === "time"}
                onPress={() => pick("time")}
              />
            </FormField>
            <FormField name="place">
              <SelectField
                label="集合地点"
                requirement="必填"
                value={form.place}
                error={shown.place}
                open={picking === "place"}
                onPress={() => pick("place")}
              />
            </FormField>
            <FormField name="limit">
              <View className="min-h-12 flex-row items-center justify-between gap-3">
                {/* 读屏念步进器自己的名称 */}
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  className="shrink"
                >
                  <Text className="text-soft-md font-medium text-soft-text-primary">人数上限</Text>
                  <Text className="text-soft-sm text-soft-text-secondary">包括自己</Text>
                </View>
                <Stepper
                  label="人数上限，包括自己"
                  min={1}
                  value={form.limit}
                  onChange={(limit) => change({ limit })}
                />
              </View>
            </FormField>
            <FormField name="intro">
              <TextArea
                label="活动介绍"
                requirement="选填"
                placeholder="路线、强度和注意事项"
                maxLength={200}
                value={form.intro}
                onChangeText={(intro) => change({ intro })}
                // 页面还在切入时，Android 不理会 focus()，键盘弹不出来
                autoFocus={startWriting}
              />
            </FormField>
            <FormField name="images">
              <ImageUpload
                {...images}
                label="图片"
                max={6}
                helper="支持 JPG、PNG，单张不超过 10 MB"
              />
            </FormField>
          </>
        )}
      </FormPage>
      <Picker
        type="datetime"
        visible={picking === "time"}
        onClose={() => setPicking(undefined)}
        title="选择日期和时间"
        min={today}
        value={form.time}
        onConfirm={(time) => change({ time })}
      />
      <Picker
        type="list"
        visible={picking === "place"}
        onClose={() => setPicking(undefined)}
        title="选择集合地点"
        options={places.map((place) => ({ value: place, label: place }))}
        value={form.place === "" ? undefined : form.place}
        onConfirm={(place) => change({ place })}
      />
    </>
  );
}
