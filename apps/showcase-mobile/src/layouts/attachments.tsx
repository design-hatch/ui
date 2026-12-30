import { FileUpload, type FileUploadProps } from "@ui/mobile-soft/file-upload";
import { ImageUpload, type ImageUploadProps } from "@ui/mobile-soft/image-upload";
import { FormField, FormPage, uploadError } from "./form-page";
import type { SubmitResult } from "./use-submit";

const EMPTY = "至少添加 1 张图片或 1 个文件";

export type AttachmentsPageProps = {
  /** 图片和文件各自的进度从外面传进来，选好就开始传，不等点提交 */
  images: Pick<ImageUploadProps, "images" | "onAdd" | "onRemove" | "onRetry">;
  files: Pick<FileUploadProps, "files" | "onAdd" | "onRemove" | "onRetry">;
  onBack: () => void;
  /** 都传完了才会调用 */
  onSubmit: () => SubmitResult;
};

/** 设计稿“表单_上传中”：每个文件各自显示进度，可以单独取消。没传完就点提交，传完自动提交 */
export function AttachmentsPage({ images, files, onBack, onSubmit }: AttachmentsPageProps) {
  const empty = images.images.length + files.files.length === 0;
  return (
    <FormPage
      loose
      title="添加附件"
      action="提交"
      errors={{
        images: empty ? EMPTY : uploadError(images.images),
        files: uploadError(files.files),
      }}
      uploads={[...images.images, ...files.files]}
      onBack={onBack}
      onSubmit={onSubmit}
    >
      {(shown) => (
        <>
          <FormField name="images">
            <ImageUpload
              {...images}
              label="图片"
              max={6}
              helper="支持 JPG、PNG，单张不超过 10 MB"
              // 有没传上去的，组件自己会写
              error={shown.images === EMPTY ? EMPTY : undefined}
            />
          </FormField>
          <FormField name="files">
            <FileUpload
              {...files}
              label="附件"
              max={3}
              helper="支持 PDF、Word、Excel，单个不超过 20 MB"
            />
          </FormField>
        </>
      )}
    </FormPage>
  );
}
