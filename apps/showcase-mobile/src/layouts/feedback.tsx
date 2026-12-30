import { useState } from "react";
import { View } from "react-native";
import { Chip } from "@ui/mobile-soft/chip";
import { ImageUpload, type ImageUploadProps } from "@ui/mobile-soft/image-upload";
import { Text } from "@ui/mobile-soft/text";
import { TextArea } from "@ui/mobile-soft/text-area";
import { TextField } from "@ui/mobile-soft/text-field";
import { FormField, FormPage, uploadError } from "./form-page";
import type { SubmitResult } from "./use-submit";

export type FeedbackForm = {
  /** 问题类型 */
  kind: string;
  detail: string;
  /** 手机号或邮箱，可以不填 */
  contact: string;
};

/** 选好的截图和各自的进度。选图和上传都由外面做 */
export type FeedbackImages = Pick<ImageUploadProps, "images" | "onAdd" | "onRemove" | "onRetry">;

export type FeedbackPageProps = {
  /** 可以选的问题类型 */
  kinds: readonly string[];
  /** 打开时填好的内容，例如默认的问题类型 */
  initialForm: FeedbackForm;
  images: FeedbackImages;
  onBack: () => void;
  /** 改过任何一项就通知，离开前要不要先问一声由外面决定 */
  onFormChange?: (form: FeedbackForm) => void;
  /** 手机型号、系统和版本号由外面一起带上，不让用户填 */
  onSubmit: (form: FeedbackForm) => SubmitResult;
};

/** 设计稿“客服_意见反馈”：只有问题描述是必填 */
export function FeedbackPage({
  kinds,
  initialForm,
  images,
  onBack,
  onFormChange,
  onSubmit,
}: FeedbackPageProps) {
  const [form, setForm] = useState(initialForm);
  const change = (patch: Partial<FeedbackForm>) => {
    const next = { ...form, ...patch };
    setForm(next);
    onFormChange?.(next);
  };
  return (
    <FormPage
      title="意见反馈"
      action="提交"
      errors={{
        detail: form.detail.trim() === "" ? "请填写问题描述" : undefined,
        images: uploadError(images.images),
      }}
      uploads={images.images}
      onBack={onBack}
      onSubmit={() => onSubmit(form)}
    >
      {(shown) => (
        <>
          <FormField name="kind">
            <View className="gap-1.5">
              <Text className="text-soft-md font-medium text-soft-text-primary">问题类型</Text>
              <View className="flex-row flex-wrap gap-2">
                {kinds.map((kind) => (
                  <Chip
                    key={kind}
                    label={kind}
                    selected={kind === form.kind}
                    onPress={() => change({ kind })}
                  />
                ))}
              </View>
            </View>
          </FormField>
          <FormField name="detail">
            <TextArea
              label="问题描述"
              requirement="必填"
              placeholder="当时在做什么，出了什么问题"
              maxLength={500}
              value={form.detail}
              onChangeText={(detail) => change({ detail })}
              error={shown.detail}
            />
          </FormField>
          <FormField name="images">
            <ImageUpload
              {...images}
              label="截图"
              max={6}
              helper="支持 JPG、PNG，单张不超过 10 MB"
            />
          </FormField>
          <FormField name="contact">
            <TextField
              label="联系方式"
              requirement="选填"
              placeholder="手机号或邮箱"
              helper="只用来回复这次反馈"
              value={form.contact}
              onChangeText={(contact) => change({ contact })}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
            />
          </FormField>
        </>
      )}
    </FormPage>
  );
}
