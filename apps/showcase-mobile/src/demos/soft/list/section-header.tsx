import { CloseIcon } from "@ui/mobile-soft/icons";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../../section";

export function SectionHeaderDemo() {
  return (
    <Section title="区块标题">
      <SectionHeader title="只有标题" />
      <SectionHeader
        title="带文字操作"
        action={{ label: "全部", onPress: () => toast.text("点了全部") }}
      />
      <SectionHeader
        title="文字操作，没有箭头"
        action={{ label: "修改", onPress: () => toast.text("点了修改"), chevron: false }}
      />
      <SectionHeader
        title="暂时不能点"
        action={{ label: "修改", onPress: () => {}, chevron: false, disabled: true }}
      />
      <SectionHeader
        title="带图标操作"
        action={{ icon: CloseIcon, label: "清空", onPress: () => toast.text("点了清空") }}
      />
      <SectionHeader
        title="一段很长很长的标题，用来检查放不下时会不会换到第二行"
        action={{ label: "全部", onPress: () => {} }}
      />
    </Section>
  );
}
