import { Globe } from "lucide-react";
import {
  OptionDivider,
  OptionEmpty,
  OptionItem,
  OptionPanel,
  OptionTitle,
} from "@ui/desktop/option-panel";
import { Row } from "../../row";

/** 停着、选中、禁用平时由 Base UI 加，这里直接写上，把几种样子摆出来 */
const OPTION_PANEL_STATES = {
  active: { "data-highlighted": "" },
  selected: { "data-selected": "" },
  disabled: { "data-disabled": "" },
} as const;

export function OptionPanelDemo() {
  const { active, selected, disabled } = OPTION_PANEL_STATES;
  return (
    <>
      <Row label="选项">
        <div className="grid w-full max-w-180 grid-cols-2 gap-2 rounded-ui-lg bg-ui-bg-surface ground-ui-surface p-3">
          <OptionItem>选项文字</OptionItem>
          <OptionItem {...active}>停着的一项</OptionItem>
          <OptionItem {...selected}>已选</OptionItem>
          <OptionItem {...disabled}>禁用</OptionItem>
          <OptionItem icon={Globe} description="补充说明">
            带图标和补充
          </OptionItem>
          <OptionItem icon={Globe} description="补充说明" {...active}>
            停着，带图标和补充
          </OptionItem>
          <OptionItem icon={Globe} description="补充说明" {...selected}>
            一段很长、放不下的选项文字，后面用省略号代替，不换行
          </OptionItem>
          <OptionItem icon={Globe} description="补充说明" {...disabled} {...selected}>
            已选但禁用
          </OptionItem>
        </div>
      </Row>
      <Row label="面板">
        <div className="flex flex-wrap items-start gap-6">
          <OptionPanel className="w-60">
            <OptionItem {...selected}>跟随系统</OptionItem>
            <OptionItem {...active}>浅色</OptionItem>
            <OptionItem>深色</OptionItem>
            <OptionItem {...disabled}>高对比度</OptionItem>
          </OptionPanel>
          <OptionPanel className="w-60">
            <OptionTitle>最近使用</OptionTitle>
            <OptionItem {...selected}>简体中文</OptionItem>
            <OptionItem>English</OptionItem>
            <OptionDivider />
            <OptionTitle>全部语言</OptionTitle>
            <OptionItem>繁體中文</OptionItem>
            <OptionItem>日本語</OptionItem>
          </OptionPanel>
          <OptionPanel className="w-60">
            <OptionEmpty />
          </OptionPanel>
        </div>
      </Row>
    </>
  );
}
