import { HardDrive, Languages, Settings2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { SettingGroup, SettingRow } from "@/components/ui/setting-row";
import { Switch } from "@/components/ui/switch";
import { Row } from "../../row";

const SETTING_NOTE = "一句话说明打开后会怎样";
const SETTING_THEMES = [
  { value: "system", label: "跟随系统" },
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
];

/** 每种样子各一行。禁用的再来一遍 */
function SettingKinds({ disabled = false }: { disabled?: boolean }) {
  const base = { title: "设置名称", description: SETTING_NOTE, disabled };
  return (
    <SettingGroup title={disabled ? "禁用" : "默认"} className="w-100">
      <SettingRow {...base}>{(control) => <Switch {...control} defaultChecked />}</SettingRow>
      <SettingRow {...base}>
        <SelectField
          label="设置名称"
          labelHidden
          options={SETTING_THEMES}
          defaultValue="system"
          disabled={disabled}
          className="w-40"
        />
      </SettingRow>
      <SettingRow {...base}>
        <Button variant="secondary" disabled={disabled}>
          更改…
        </Button>
      </SettingRow>
      <SettingRow {...base} onClick={() => {}} />
      <SettingRow {...base} value="1.0.0" />
      <SettingRow {...base} icon={Settings2} value="简体中文" onClick={() => {}} />
    </SettingGroup>
  );
}

export function SettingRowDemo() {
  const [launch, setLaunch] = useState(true);
  const [opened, setOpened] = useState(0);
  return (
    <>
      <Row label="种类">
        <SettingKinds />
        <SettingKinds disabled />
      </Row>
      <Row label="不能改的写明原因">
        <SettingGroup className="w-100">
          <SettingRow
            title="自动更新"
            description="有新版本时在后台下载"
            disabled
            reason="由管理员统一设置，不能在这里改"
          >
            {(control) => <Switch {...control} defaultChecked />}
          </SettingRow>
          <SettingRow title="已登录的设备" description="3 台设备" onClick={() => {}} />
          <SettingRow title="当前版本" description="已经是最新的" value="1.0.0" />
          <SettingRow title="没有说明的一行">{(control) => <Switch {...control} />}</SettingRow>
        </SettingGroup>
      </Row>
      <Row label="整组禁用">
        <fieldset disabled className="flex">
          <SettingGroup className="w-100">
            <SettingRow title="开机时启动" description="登录系统后自动在后台运行">
              {(control) => <Switch {...control} defaultChecked />}
            </SettingRow>
            <SettingRow title="存储" onClick={() => {}} />
          </SettingGroup>
        </fieldset>
      </Row>
      <Row label="走一遍">
        <SettingGroup title="启动" className="w-140">
          <SettingRow
            title="开机时启动"
            description={launch ? "登录系统后自动在后台运行" : "要用的时候自己打开"}
          >
            {(control) => <Switch {...control} checked={launch} onCheckedChange={setLaunch} />}
          </SettingRow>
          <SettingRow title="外观">
            <SelectField
              label="外观"
              labelHidden
              options={SETTING_THEMES}
              defaultValue="system"
              className="w-40"
            />
          </SettingRow>
          <SettingRow
            icon={Languages}
            title="语言"
            description="重启应用后生效"
            value="跟随系统"
            onClick={() => setOpened(opened + 1)}
          />
          <SettingRow
            icon={HardDrive}
            title="数据位置"
            description="文稿/应用数据/一个名称特别长特别长特别长特别长特别长特别长特别长的文件夹"
          >
            <Button variant="secondary" onClick={() => setOpened(opened + 1)}>
              更改…
            </Button>
          </SettingRow>
          <SettingRow title="当前版本" value="2.4.0" />
        </SettingGroup>
        <span className="text-ui-sm text-ui-text-secondary">打开过 {opened} 次</span>
      </Row>
    </>
  );
}
