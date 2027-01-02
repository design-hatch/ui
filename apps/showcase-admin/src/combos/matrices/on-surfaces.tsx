import { Bell, Plus } from "lucide-react";
import { useState } from "react";
import { Accordion, AccordionItem } from "@ui/admin/accordion";
import { Avatar } from "@ui/admin/avatar";
import { AvatarGroup } from "@ui/admin/avatar-group";
import { Badge } from "@ui/admin/badge";
import { Banner } from "@ui/admin/banner";
import { Button } from "@ui/admin/button";
import { ButtonGroup, GroupButton } from "@ui/admin/button-group";
import { Checkbox } from "@ui/admin/checkbox";
import { DateField } from "@ui/admin/date-field";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { Divider } from "@ui/admin/divider";
import { DropZone } from "@ui/admin/drop-zone";
import { EventBlock } from "@ui/admin/event-block";
import { FilterBar } from "@ui/admin/filter-bar";
import { IconButton } from "@ui/admin/icon-button";
import { Kbd } from "@ui/admin/kbd";
import { Link } from "@ui/admin/link";
import { ListGroup, ListItem } from "@ui/admin/list-item";
import { MultiSelect } from "@ui/admin/multi-select";
import { NumberField } from "@ui/admin/number-field";
import { OptionCard } from "@ui/admin/option-card";
import { ProgressBar } from "@ui/admin/progress-bar";
import { ProgressRing } from "@ui/admin/progress-ring";
import { Radio, RadioGroup } from "@ui/admin/radio";
import { SearchField } from "@ui/admin/search-field";
import { SegmentedControl } from "@ui/admin/segmented-control";
import { SelectField } from "@ui/admin/select-field";
import { SkeletonBlock, SkeletonGroup } from "@ui/admin/skeleton";
import { Slider } from "@ui/admin/slider";
import { Spinner } from "@ui/admin/spinner";
import { StatusDot } from "@ui/admin/status-dot";
import { Steps } from "@ui/admin/steps";
import { Switch } from "@ui/admin/switch";
import { Tabs } from "@ui/admin/tabs";
import { Tag, type TagTone } from "@ui/admin/tag";
import { TagInput } from "@ui/admin/tag-input";
import { TextArea } from "@ui/admin/text-area";
import { TextField } from "@ui/admin/text-field";
import { Timeline, TimelineItem } from "@ui/admin/timeline";
import { Case, nothing, type Surface, surfaceName, Swatch } from "../matrix";

const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
] as const;
const BUTTONS = ["primary", "secondary", "outline", "ghost", "danger", "danger-solid"] as const;
const ICON_BUTTONS = ["ghost", "outline", "subtle", "primary", "danger"] as const;
const TONES: TagTone[] = ["neutral", "brand", "success", "warning", "error", "info"];
const TABS = [
  { value: "a", label: "标签页", badge: 3 },
  { value: "b", label: "第二页", badge: 12 },
] as const;

const line = "flex flex-wrap items-center gap-3";

/** 带框的输入 */
function Inputs() {
  const [text, setText] = useState("");
  const [tags, setTags] = useState(["标签一", "标签二"]);
  const [picked, setPicked] = useState<("a" | "b")[]>(["a"]);
  return (
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4">
      <TextField aria-label="文本框" placeholder="文本框" />
      <SearchField placeholder="搜索框" value={text} onValueChange={setText} />
      <SelectField
        aria-label="选择框"
        placeholder="选择框"
        options={OPTIONS}
        value={null}
        onValueChange={nothing}
      />
      <NumberField aria-label="数字框" value={12} onValueChange={nothing} />
      <DateField aria-label="日期框" value={null} onValueChange={nothing} />
      <MultiSelect aria-label="多选" options={OPTIONS} value={picked} onValueChange={setPicked} />
      <TagInput aria-label="标签输入" value={tags} onValueChange={setTags} />
      <TextArea
        aria-label="多行文本"
        placeholder="多行文本"
        rows={1}
        value=""
        onValueChange={nothing}
      />
      <TextField
        aria-label="只读的"
        readOnly
        leading={<Tag size="sm">标签</Tag>}
        trailing={<Badge count={12} tone="neutral" />}
        defaultValue="只读的"
      />
    </div>
  );
}

/** 按钮、徽标、标签这些小件 */
function Small() {
  return (
    <>
      <div className={line}>
        {BUTTONS.map((variant) => (
          <Button key={variant} variant={variant}>
            按钮
          </Button>
        ))}
        <Button variant="secondary" loading>
          加载中
        </Button>
        <Button disabled>禁用</Button>
        <ButtonGroup aria-label="按钮组">
          <GroupButton>左</GroupButton>
          <GroupButton>右</GroupButton>
        </ButtonGroup>
        <Button variant="outline">
          按钮
          <Badge count={12} tone="neutral" />
        </Button>
      </div>
      <div className={line}>
        {ICON_BUTTONS.map((variant) => (
          <IconButton key={variant} variant={variant} icon={Plus} label="图标按钮" />
        ))}
        <IconButton icon={Plus} label="选中的图标按钮" selected />
        <IconButton icon={Plus} label="禁用的图标按钮" disabled />
        <IconButton icon={Bell} label="带数字" badge={<Badge count={3} />} />
        <IconButton icon={Bell} label="带圆点" badge={<Badge />} />
        <Avatar name="头像" />
        <Avatar name="头像" badge={<Badge count={3} />} />
        <Avatar name="头像" badge={<Badge />} badgePosition="bottom" />
        <AvatarGroup max={3}>
          {["一", "二", "三", "四", "五"].map((name) => (
            <Avatar key={name} name={name} />
          ))}
        </AvatarGroup>
        <Badge count={12} />
        <Badge count={12} tone="neutral" />
        <Badge text="新" tone="brand" />
      </div>
      <div className={line}>
        {TONES.map((tone) => (
          <Tag key={tone} tone={tone}>
            标签
          </Tag>
        ))}
        {TONES.map((tone) => (
          <Tag key={tone} tone={tone} variant="outline">
            描边
          </Tag>
        ))}
        <Tag onRemove={nothing}>能移除</Tag>
        <StatusDot tone="success">状态点</StatusDot>
        <StatusDot tone="neutral">状态点</StatusDot>
        <Kbd keys="mod+k" />
        <Link href="/component/on-surfaces">链接</Link>
        <Spinner />
        <Spinner tone="neutral" />
      </div>
    </>
  );
}

/** 选择和进度 */
function Choices() {
  const [on, setOn] = useState(true);
  const [value, setValue] = useState<"a" | "b">("a");
  const [amount, setAmount] = useState(40);
  return (
    <>
      <div className={line}>
        <Checkbox checked={on} onCheckedChange={setOn}>
          复选
        </Checkbox>
        <Checkbox checked={!on} onCheckedChange={(next) => setOn(!next)}>
          没选的
        </Checkbox>
        <RadioGroup aria-label="单选" layout="horizontal" value={value} onValueChange={setValue}>
          <Radio value="a">单选</Radio>
          <Radio value="b">没选的</Radio>
        </RadioGroup>
        <Switch aria-label="开关" checked={on} onCheckedChange={setOn} />
        <Switch aria-label="关着的开关" checked={!on} onCheckedChange={(next) => setOn(!next)} />
        <SegmentedControl
          aria-label="分段控件"
          options={OPTIONS}
          value={value}
          onValueChange={setValue}
        />
      </div>
      <div className="grid items-center gap-4 md:grid-cols-3">
        <ProgressBar value={64} label="进度条" />
        <div className={line}>
          <ProgressRing value={64} label="环形进度" />
          <SkeletonGroup className="flex flex-1 flex-col gap-2">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-2/3" />
          </SkeletonGroup>
        </div>
        <Slider aria-label="滑块" value={amount} onValueChange={setAmount} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Tabs label="标签页" items={TABS} value={value} onValueChange={setValue} />
        <Tabs
          variant="pill"
          label="带底色的标签页"
          items={TABS}
          value={value}
          onValueChange={setValue}
        />
      </div>
    </>
  );
}

/** 占一块地方的：列表、描述、时间线、步骤 */
function Blocks() {
  return (
    <>
      <Divider />
      <Steps items={[{ title: "做完的" }, { title: "正在做" }, { title: "还没到" }]} current={1} />
      <FilterBar
        conditions={[{ key: "a", field: "字段", value: "选项一" }]}
        fields={[{ key: "b", label: "另一个" }]}
        onRemove={nothing}
        onAdd={nothing}
        onClear={nothing}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Banner tone="info" title="横幅" actions={<Link onClick={nothing}>操作</Link>} />
        <Banner tone="error" title="出错的横幅" onClose={nothing} />
        <EventBlock title="日程块" description="10:00" onClick={nothing} />
        <ListGroup label="列表">
          <ListItem
            icon={Bell}
            title="列表项"
            description="说明"
            trailing="昨天"
            onClick={nothing}
          />
          <ListItem icon={Bell} title="选中的" description="说明" selected onClick={nothing} />
        </ListGroup>
        <Timeline>
          <TimelineItem variant="solid">
            <p className="text-ui-md/6">时间线</p>
          </TimelineItem>
          <TimelineItem>
            <p className="text-ui-md/6">上一步</p>
          </TimelineItem>
        </Timeline>
        <DescriptionList columns={1}>
          <DescriptionItem label="描述列表">内容</DescriptionItem>
          <DescriptionItem label="没有值" />
        </DescriptionList>
        <Accordion defaultValue={["a"]}>
          <AccordionItem value="a" title="折叠面板">
            展开的内容。
          </AccordionItem>
          <AccordionItem value="b" title="收起的">
            看不到。
          </AccordionItem>
        </Accordion>
        <OptionCard title="选项卡片" description="一句说明" checked onCheckedChange={nothing} />
        <DropZone onSelect={nothing} />
      </div>
    </>
  );
}

const SURFACES: Surface[] = ["page", "surface", "raised", "sunken"];

/**
 * 同样的一批控件放在四种底色上。头像和角标外面描的一圈、描边标签、步骤条的圆圈要和底一样；
 * 输入框、描边按钮在哪种底上都是白底加描边
 */
export function OnSurfacesMatrix() {
  return SURFACES.map((surface) => (
    <Case key={surface} label={surfaceName(surface)}>
      <Swatch surface={surface} className="flex flex-col gap-4">
        <Inputs />
        <Small />
        <Choices />
        <Blocks />
      </Swatch>
    </Case>
  ));
}
