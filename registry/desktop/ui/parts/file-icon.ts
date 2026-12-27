import {
  File as FileIcon,
  FileArchive,
  FileCode,
  FileImage,
  FileMusic,
  FileSpreadsheet,
  FileText,
  FileVideoCamera,
} from "lucide-react";
import type { IconComponent } from "@/components/ui/lib";

const ICONS: readonly [IconComponent, string][] = [
  [FileSpreadsheet, "xlsx xls csv numbers ods tsv"],
  [FileText, "pdf doc docx pages txt md rtf odt ppt pptx key"],
  [FileImage, "jpg jpeg png gif webp svg bmp heic avif tiff"],
  [FileVideoCamera, "mp4 mov avi mkv webm m4v"],
  [FileMusic, "mp3 wav m4a flac aac ogg"],
  [FileArchive, "zip rar 7z tar gz"],
  [FileCode, "json xml html css js ts yaml yml sql"],
];

/** 文件的图标，按后缀分，颜色都一样。认不出来的用一张白纸 */
export function iconOfFile(name: string): IconComponent {
  const suffix = name.split(".").at(-1)?.toLowerCase() ?? "";
  return ICONS.find(([, suffixes]) => suffixes.split(" ").includes(suffix))?.[0] ?? FileIcon;
}
