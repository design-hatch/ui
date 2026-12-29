import { toast } from "@/components/ui/toast";

/** 从系统拖到一个文件夹上的：文件交给 upload，里面的文件夹传不了，说一声 */
export const takeDropped =
  (upload: (files: readonly File[], folder: string) => void) =>
  (files: readonly File[], folder: string, skipped: readonly string[]) => {
    const [first] = skipped;
    if (first !== undefined)
      toast.error(
        skipped.length === 1
          ? `“${first}”没有加上，不支持文件夹`
          : `${skipped.length} 个文件夹没有加上，不支持文件夹`,
      );
    if (files.length) upload(files, folder);
  };
