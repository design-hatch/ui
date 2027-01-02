import { HardDrive, Languages, Settings2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { SelectField } from "@ui/desktop/select-field";
import { ControlGroup, ControlRow } from "@ui/desktop/control-row";
import { Switch } from "@ui/desktop/switch";
import { Row } from "../../row";

const CONTROL_NOTE = "一句话说明打开后会怎样";
const CONTROL_THEMES = [
  { value: "system", label: "跟随系统" },
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
];

/** 每种样子各一行。禁用的再来一遍 */
function ControlKinds({ disabled = false }: { disabled?: boolean }) {
  const base = { title: "设置名称", description: CONTROL_NOTE, disabled };
  return (
    <ControlGroup title={disabled ? "禁用" : "默认"} className="w-100">
      <ControlRow {...base}>{(control) => <Switch {...control} defaultChecked />}</ControlRow>
      <ControlRow {...base}>
        <SelectField
          label="设置名称"
          hideLabel
          options={CONTROL_THEMES}
          defaultValue="system"
          disabled={disabled}
          className="w-40"
        />
      </ControlRow>
      <ControlRow {...base}>
        <Button variant="secondary" disabled={disabled}>
          更改…
        </Button>
      </ControlRow>
      <ControlRow {...base} onClick={() => {}} />
      <ControlRow {...base} trailing="1.0.0" />
      <ControlRow {...base} icon={Settings2} trailing="简体中文" onClick={() => {}} />
    </ControlGroup>
  );
}

export function ControlRowDemo() {
  const [launch, setLaunch] = useState(true);
  const [opened, setOpened] = useState(0);
  return (
    <>
      <Row label="种类">
        <ControlKinds />
        <ControlKinds disabled />
      </Row>
      <Row label="不能改的写明原因">
        <ControlGroup className="w-100">
          <ControlRow
            title="自动更新"
            description={
              <span className="text-ui-text-tertiary">由管理员统一设置，不能在这里改</span>
            }
            disabled
          >
            {(control) => <Switch {...control} defaultChecked />}
          </ControlRow>
          <ControlRow title="已登录的设备" description="3 台设备" onClick={() => {}} />
          <ControlRow title="当前版本" description="已经是最新的" trailing="1.0.0" />
          <ControlRow title="没有说明的一行">{(control) => <Switch {...control} />}</ControlRow>
        </ControlGroup>
      </Row>
      <Row label="整组禁用">
        <fieldset disabled className="flex">
          <ControlGroup className="w-100">
            <ControlRow title="开机时启动" description="登录系统后自动在后台运行">
              {(control) => <Switch {...control} defaultChecked />}
            </ControlRow>
            <ControlRow title="存储" onClick={() => {}} />
          </ControlGroup>
        </fieldset>
      </Row>
      <Row label="走一遍">
        <ControlGroup title="启动" className="w-140">
          <ControlRow
            title="开机时启动"
            description={launch ? "登录系统后自动在后台运行" : "要用的时候自己打开"}
          >
            {(control) => <Switch {...control} checked={launch} onCheckedChange={setLaunch} />}
          </ControlRow>
          <ControlRow title="外观">
            <SelectField
              label="外观"
              hideLabel
              options={CONTROL_THEMES}
              defaultValue="system"
              className="w-40"
            />
          </ControlRow>
          <ControlRow
            icon={Languages}
            title="语言"
            description="重启应用后生效"
            trailing="跟随系统"
            onClick={() => setOpened(opened + 1)}
          />
          <ControlRow
            icon={HardDrive}
            title="数据位置"
            description="文稿/应用数据/一个名称特别长特别长特别长特别长特别长特别长特别长的文件夹"
          >
            <Button variant="secondary" onClick={() => setOpened(opened + 1)}>
              更改…
            </Button>
          </ControlRow>
          <ControlRow title="当前版本" trailing="2.4.0" />
        </ControlGroup>
        <span className="text-ui-sm text-ui-text-secondary">打开过 {opened} 次</span>
      </Row>
    </>
  );
}
