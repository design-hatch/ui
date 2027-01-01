import { IconButton } from "@ui/mobile-soft/icon-button";
import { ChevronRightIcon, CloseIcon } from "@ui/mobile-soft/icons";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { TextButton } from "@ui/mobile-soft/text-button";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../section";

export function SectionHeaderDemo() {
  return (
    <Section title="区块标题">
      <SectionHeader title="只有标题" />
      <SectionHeader
        title="带文字操作"
        trailing={
          <TextButton
            label="全部"
            tone="secondary"
            weight="regular"
            trailingIcon={ChevronRightIcon}
            onPress={() => toast.text("点了全部")}
          />
        }
      />
      <SectionHeader
        title="文字操作，没有箭头"
        trailing={
          <TextButton
            label="修改"
            tone="secondary"
            weight="regular"
            onPress={() => toast.text("点了修改")}
          />
        }
      />
      <SectionHeader
        title="暂时不能点"
        trailing={<TextButton label="修改" tone="secondary" weight="regular" disabled />}
      />
      <SectionHeader
        title="带图标操作"
        trailing={<IconButton size="sm" icon={CloseIcon} onPress={() => toast.text("点了清空")} />}
      />
      <SectionHeader
        title="一段很长很长的标题，用来检查放不下时会不会换到第二行"
        trailing={
          <TextButton
            label="全部"
            tone="secondary"
            weight="regular"
            trailingIcon={ChevronRightIcon}
            onPress={() => {}}
          />
        }
      />
    </Section>
  );
}
