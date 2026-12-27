import { fileSize } from "./file-size";

/** 文件夹里的一项 */
export type FileEntry = {
  id: string;
  /** 文件带后缀写 */
  name: string;
} & (
  | {
      folder: true;
      /** 里面有几项 */
      count: number;
    }
  | {
      folder?: false;
      /** 字节 */
      size: number;
      /** 图片的地址，不是图片就不写 */
      src?: string;
    }
);

/** 名称下面的小字：48 项、8.6 MB */
export const entryDetail = (entry: FileEntry) =>
  entry.folder ? `${entry.count} 项` : fileSize(entry.size);
