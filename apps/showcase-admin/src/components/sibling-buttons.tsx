import { ChevronDown, ChevronUp } from "lucide-react";
import { IconButton } from "@ui/admin/icon-button";
import type { IconComponent } from "@ui/admin/lib";

type Props = {
  /** 到头了的那一边不传，按钮变灰 */
  onPrevious?: () => void;
  onNext?: () => void;
};

/** 不关抽屉就换到列表里的上一条、下一条，放进 Drawer 的 trailing */
export const SiblingButtons = ({ onPrevious, onNext }: Props) => (
  <>
    <Sibling icon={ChevronUp} label="上一条" onClick={onPrevious} />
    <Sibling icon={ChevronDown} label="下一条" onClick={onNext} />
  </>
);

type SiblingProps = { icon: IconComponent; label: string; onClick?: () => void };

const Sibling = ({ icon, label, onClick }: SiblingProps) => (
  <IconButton
    icon={icon}
    label={label}
    size="sm"
    tooltip="bottom"
    disabled={!onClick}
    // 一直点到头时，焦点还留在按钮上
    focusableWhenDisabled
    onClick={onClick}
  />
);
