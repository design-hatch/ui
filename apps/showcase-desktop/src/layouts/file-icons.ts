import { FileText, Folder, Image, Music, Presentation, Table } from "lucide-react";
import type { IconComponent } from "@/components/ui/lib";
import { type FileKind, kindOf } from "./files";

const ICONS: Record<FileKind, IconComponent> = {
  folder: Folder,
  image: Image,
  text: FileText,
  sheet: Table,
  slides: Presentation,
  audio: Music,
  other: FileText,
};

/** 树、列表和传输面板里的小图标。宫格里的大图标由宫格自己按后缀选 */
export const fileIcon = (item: { name: string; folder?: boolean }) => ICONS[kindOf(item)];
