import { useEffect, useState } from "react";
import { AvatarUpload } from "@/components/ui/avatar-upload";
import { FormItem } from "@/components/ui/form-item";
import { Row } from "../../row";
import { PICTURES } from "../../samples/pictures";

const ignore = () => {};

/** 真的项目里，onSelect 以后先打开自己的裁剪，裁成方的再上传。这里省掉裁剪，直接假装上传 */
function Live() {
  const [file, setFile] = useState<File>();
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (!uploading) return;
    const timer = setTimeout(() => setUploading(false), 1500);
    return () => clearTimeout(timer);
  }, [uploading]);
  return (
    <FormItem
      label="头像"
      description="选好后先裁成方的再上传。裁剪由使用方做，这里省掉了"
      className="w-100"
    >
      <AvatarUpload
        file={file}
        uploading={uploading}
        maxMB={5}
        onSelect={(next) => {
          setFile(next);
          setUploading(true);
        }}
      />
    </FormItem>
  );
}

export function AvatarUploadDemo() {
  return (
    <>
      <Row label="可以操作">
        <Live />
      </Row>
      <Row label="没有、已有、上传中">
        <AvatarUpload onSelect={ignore} />
        <AvatarUpload src={PICTURES[0]} onSelect={ignore} />
        <AvatarUpload uploading onSelect={ignore} />
        <AvatarUpload src="/missing.png" onSelect={ignore} />
      </Row>
      <Row label="资料页，排成一行">
        <AvatarUpload name="张三" maxMB={2} onSelect={ignore} className="w-120" />
        <AvatarUpload name="张三" src={PICTURES[0]} maxMB={2} onSelect={ignore} className="w-120" />
        <AvatarUpload name="张三" uploading maxMB={2} onSelect={ignore} className="w-120" />
        <AvatarUpload name="张三" disabled maxMB={2} onSelect={ignore} className="w-120" />
      </Row>
      <Row label="出错">
        <AvatarUpload error onSelect={ignore} />
        <AvatarUpload error src={PICTURES[0]} onSelect={ignore} />
      </Row>
      <Row label="禁用">
        <AvatarUpload disabled onSelect={ignore} />
        <AvatarUpload disabled src={PICTURES[0]} onSelect={ignore} />
      </Row>
    </>
  );
}
