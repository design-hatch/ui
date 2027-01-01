import { ArrowLeft } from "lucide-react";
import { IconButton } from "@ui/admin/icon-button";

/** 页头标题左边的返回，放进 PageHeader 的 leading */
export const BackButton = ({ onClick }: { onClick: () => void }) => (
  <IconButton icon={ArrowLeft} label="返回" onClick={onClick} />
);
