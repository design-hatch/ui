import { Bell, Copy, Download, Image, Plus, Star } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { AvatarGroup } from "@ui/desktop/avatar-group";
import { Badge } from "@ui/desktop/badge";
import { Banner } from "@ui/desktop/banner";
import { Button } from "@ui/desktop/button";
import { Checkbox } from "@ui/desktop/checkbox";
import { ColorField } from "@ui/desktop/color-field";
import { ComboBox } from "@ui/desktop/combo-box";
import { DateField } from "@ui/desktop/date-field";
import { Divider } from "@ui/desktop/divider";
import { MenuItem } from "@ui/desktop/dropdown-menu";
import { HotkeyField } from "@ui/desktop/hotkey-field";
import { IconButton } from "@ui/desktop/icon-button";
import { Kbd } from "@ui/desktop/kbd";
import { Link } from "@ui/desktop/link";
import { NumberField } from "@ui/desktop/number-field";
import { PasswordField } from "@ui/desktop/password-field";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { ProgressRing } from "@ui/desktop/progress-ring";
import { RadioGroup } from "@ui/desktop/radio";
import { SearchField } from "@ui/desktop/search-field";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { SelectField } from "@ui/desktop/select-field";
import { SkeletonBlock, SkeletonGroup } from "@ui/desktop/skeleton";
import { Slider } from "@ui/desktop/slider";
import { Spinner } from "@ui/desktop/spinner";
import { SplitButton } from "@ui/desktop/split-button";
import { Switch } from "@ui/desktop/switch";
import { Tabs } from "@ui/desktop/tabs";
import { Tag } from "@ui/desktop/tag";
import { TextArea } from "@ui/desktop/text-area";
import { TextField } from "@ui/desktop/text-field";
import { Case, CHOICES, type Ground, GROUND_NAMES, Swatch } from "../matrix";

const TONES = ["neutral", "brand", "success", "warning", "error", "info"] as const;
const LINE = "flex flex-wrap items-center gap-3";

/** 有框的输入控件：空的、写了字的、禁用的 */
function Fields() {
  const empty = { label: "标题", hideLabel: true } as const;
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] items-start gap-3">
      <TextField label="文本框" placeholder="占位文字" trailing="毫米" />
      <TextField label="写了字" defaultValue="内容" trailing={<Kbd shortcut="mod+k" />} />
      <TextField label="禁用" defaultValue="内容" disabled description="说明文字" />
      <TextField label="出错" defaultValue="内容" error="错在哪里" />
      <SelectField {...empty} options={CHOICES} placeholder="选择框" />
      <ComboBox {...empty} options={CHOICES} placeholder="组合框" />
      <ComboBox {...empty} multiple options={CHOICES} defaultValue={["one", "two"]} />
      <DateField {...empty} />
      <NumberField {...empty} defaultValue={12} unit="毫米" />
      <PasswordField {...empty} defaultValue="secret" />
      <HotkeyField {...empty} value="mod+shift+k" onValueChange={() => {}} />
      <ColorField {...empty} defaultValue="#3478F6" />
      <SearchField placeholder="搜索框" shortcut="mod+f" />
      <TextArea {...empty} placeholder="多行文本" rows={1} />
    </div>
  );
}

function Buttons() {
  return (
    <div className={LINE}>
      <Button>主要</Button>
      <Button variant="secondary" icon={Plus}>
        次要
      </Button>
      <Button variant="ghost">文字</Button>
      <Button variant="danger">危险</Button>
      <Button variant="secondary" loading>
        加载中
      </Button>
      <Button variant="secondary" disabled>
        禁用
      </Button>
      <SplitButton variant="secondary" menu={<MenuItem>另一种</MenuItem>}>
        拆分按钮
      </SplitButton>
      <IconButton icon={Copy} label="图标按钮" />
      <IconButton icon={Star} label="选中的图标按钮" selected />
      <IconButton icon={Bell} label="带徽标" badge={<Badge count={3} />} />
      <IconButton icon={Download} label="有底色的图标按钮" variant="subtle" />
      <IconButton icon={Star} label="有底色、选中" variant="subtle" selected />
      <IconButton icon={Bell} label="有底色、带徽标" variant="subtle" badge={<Badge />} />
      <IconButton icon={Download} label="有底色、禁用" variant="subtle" disabled />
    </div>
  );
}

function Choices() {
  const [segment, setSegment] = useState("one");
  const [tab, setTab] = useState("one");
  return (
    <>
      <div className={LINE}>
        <Checkbox defaultChecked>勾选</Checkbox>
        <Checkbox>没勾选</Checkbox>
        <Checkbox disabled>禁用</Checkbox>
        <RadioGroup label="单选" hideLabel horizontal options={CHOICES} defaultValue="one" />
        <Switch aria-label="打开的开关" defaultChecked />
        <Switch aria-label="关掉的开关" />
        <Switch aria-label="禁用的开关" disabled />
        <SegmentedControl
          label="分段按钮"
          options={CHOICES}
          value={segment}
          onValueChange={setSegment}
        />
      </div>
      <Tabs
        label="标签页"
        items={CHOICES.map((item, index) => ({
          ...item,
          badge: index === 1 && <Badge tone="neutral" count={12} />,
        }))}
        value={tab}
        onValueChange={setTab}
      />
    </>
  );
}

function Marks() {
  return (
    <>
      <div className={LINE}>
        {TONES.map((tone) => (
          <Tag key={tone} tone={tone}>
            标签
          </Tag>
        ))}
        <Tag variant="outline">描边标签</Tag>
        <Badge count={3} />
        <Badge tone="neutral" count={12} />
        <Badge />
        <Kbd shortcut="mod+k" />
        <Link href="#top">链接</Link>
        <Avatar name="张三" badge={<Badge />} />
        <Avatar name="" />
        <AvatarGroup max={2}>
          <Avatar name="张三" />
          <Avatar name="李四" />
          <Avatar name="王五" />
        </AvatarGroup>
        <ProgressRing label="进度" value={40} />
        <Spinner size={16} />
      </div>
      <Divider>分割线</Divider>
      <div className="grid grid-cols-2 items-center gap-6">
        <ProgressBar label="进度条" value={40} />
        <Slider label="滑块" defaultValue={40} />
        <SkeletonGroup label={false} className="flex flex-col gap-2">
          <SkeletonBlock className="h-3 w-40 rounded-ui-sm" />
          <SkeletonBlock className="h-3 w-24 rounded-ui-sm" />
        </SkeletonGroup>
        <Banner tone="info" title="横幅" message="一句说明" />
      </div>
    </>
  );
}

const PLAIN: readonly Ground[] = ["page", "surface", "raised", "sunken"];

/** 同样的一批控件放在几种底色上，都不传管底色的参数：输入框在白的上面换成凹陷的，次要按钮换成浅蓝的 */
export function OnSurfacesMatrix() {
  return (
    <div className="flex flex-col gap-8">
      {PLAIN.map((ground) => (
        <Case key={ground} label={GROUND_NAMES[ground]}>
          <Swatch ground={ground} className="flex flex-col gap-4">
            <Fields />
            <Buttons />
            <Choices />
            <Marks />
          </Swatch>
        </Case>
      ))}
      <Case label={`${GROUND_NAMES.image}：只放自己带底色的，没有底色的在图上看不清`}>
        <Swatch ground="image" className={LINE}>
          <Button>主要</Button>
          <Button variant="secondary" icon={Plus}>
            次要
          </Button>
          <Button variant="secondary" disabled>
            禁用
          </Button>
          <IconButton icon={Download} label="有底色的图标按钮" variant="subtle" />
          <IconButton icon={Star} label="有底色、选中" variant="subtle" selected />
          <IconButton icon={Bell} label="有底色、带徽标" variant="subtle" badge={<Badge />} />
          <IconButton icon={Image} label="有底色、禁用" variant="subtle" disabled />
          {TONES.map((tone) => (
            <Tag key={tone} tone={tone}>
              标签
            </Tag>
          ))}
          <Badge count={3} />
          <Badge tone="neutral" count={12} />
          <Kbd shortcut="mod+k" />
        </Swatch>
      </Case>
    </div>
  );
}
