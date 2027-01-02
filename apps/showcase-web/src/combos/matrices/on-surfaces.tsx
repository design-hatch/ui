import { Inbox, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Accordion, AccordionItem } from "@ui/web/accordion";
import { Avatar } from "@ui/web/avatar";
import { AvatarGroup } from "@ui/web/avatar-group";
import { Badge } from "@ui/web/badge";
import { Breadcrumb } from "@ui/web/breadcrumb";
import { Button, type ButtonVariant } from "@ui/web/button";
import { Callout } from "@ui/web/callout";
import { Checkbox } from "@ui/web/checkbox";
import { CheckItem } from "@ui/web/check-item";
import { Chip } from "@ui/web/chip";
import { ChoiceCard, ChoiceCards } from "@ui/web/choice-card";
import { CodeBlock } from "@ui/web/code-block";
import { Divider } from "@ui/web/divider";
import { DropZone } from "@ui/web/drop-zone";
import { FeatureIcon } from "@ui/web/feature-icon";
import { IconButton, type IconButtonVariant } from "@ui/web/icon-button";
import { Link } from "@ui/web/link";
import { OtpField } from "@ui/web/otp-field";
import { PasswordField } from "@ui/web/password-field";
import { ProgressBar } from "@ui/web/progress-bar";
import { ProgressRing } from "@ui/web/progress-ring";
import { RadioGroup } from "@ui/web/radio";
import { SearchField } from "@ui/web/search-field";
import { SegmentedControl } from "@ui/web/segmented-control";
import { SelectField } from "@ui/web/select-field";
import { SkeletonBlock, SkeletonGroup } from "@ui/web/skeleton";
import { Spinner } from "@ui/web/spinner";
import { StatusIcon } from "@ui/web/status-icon";
import { Switch } from "@ui/web/switch";
import { Tabs } from "@ui/web/tabs";
import { Tag } from "@ui/web/tag";
import { TextArea } from "@ui/web/text-area";
import { TextField } from "@ui/web/text-field";
import { Row } from "../../row";
import { Case, NOWHERE, type Surface, surfaceName, Swatch } from "../matrix";

const nothing = () => {};

const BUTTONS: [ButtonVariant, string][] = [
  ["primary", "主要"],
  ["secondary", "次要"],
  ["ghost", "文字"],
  ["danger", "危险"],
];

const Buttons = () => (
  <>
    {BUTTONS.map(([variant, label]) => (
      <Row key={variant} label={`按钮 ${label}`}>
        <Button variant={variant}>按钮</Button>
        <Button variant={variant} size="md" icon={<Zap />}>
          带图标
        </Button>
        <Button variant={variant} loading>
          进行中
        </Button>
        <Button variant={variant} disabled>
          禁用
        </Button>
      </Row>
    ))}
  </>
);

const ICON_BUTTONS: [IconButtonVariant, string][] = [
  ["ghost", "无底"],
  ["subtle", "浅底"],
  ["elevated", "白底"],
  ["primary", "主要"],
];

const IconButtons = () => (
  <>
    {ICON_BUTTONS.map(([variant, label]) => (
      <Row key={variant} label={`图标按钮 ${label}`}>
        <IconButton variant={variant} size="lg" icon={<Inbox />} label="大" />
        <IconButton variant={variant} icon={<Inbox />} label="中" />
        <IconButton variant={variant} size="sm" icon={<Inbox />} label="小" />
        <IconButton
          variant={variant}
          icon={<Inbox />}
          label="3 条没看"
          badge={<Badge count={3} />}
        />
        <IconButton variant={variant} icon={<Inbox />} label="禁用" disabled />
        <IconButton
          variant={variant}
          icon={<Inbox />}
          label="禁用，3 条没看"
          badge={<Badge count={3} />}
          disabled
        />
      </Row>
    ))}
  </>
);

const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
  { value: "c", label: "不能选", disabled: true },
];

const Fields = () => (
  <div className="grid grid-cols-1 items-start gap-5 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
    <TextField label="文本框" placeholder="提示文字" description="说明文字" />
    <TextField label="出错" defaultValue="填了的" error="出错时的说明" />
    <TextField label="禁用" defaultValue="填了的" disabled />
    <TextField label="只读" defaultValue="填了的" readOnly />
    <PasswordField label="密码框" defaultValue="password" />
    <SelectField label="下拉选择" options={OPTIONS} />
    <TextArea label="多行文本" placeholder="提示文字" max={100} />
    <OtpField label="验证码" hideLabel={false} />
    <div className="flex flex-col gap-5">
      <SearchField placeholder="搜索框" />
      <SearchField placeholder="搜索框" defaultValue="填了的" disabled />
    </div>
  </div>
);

const Choices = () => (
  <>
    <Row label="复选">
      <Checkbox defaultChecked>选中</Checkbox>
      <Checkbox>没选</Checkbox>
      <Checkbox error>出错</Checkbox>
      <Checkbox defaultChecked disabled>
        禁用
      </Checkbox>
      <Checkbox disabled>禁用</Checkbox>
    </Row>
    <Row label="单选">
      <RadioGroup label="单选" hideLabel options={OPTIONS} defaultValue="a" />
    </Row>
    <Row label="开关">
      <Switch aria-label="开" defaultChecked />
      <Switch aria-label="关" />
      <Switch aria-label="进行中" loading defaultChecked />
      <Switch aria-label="禁用的开" defaultChecked disabled />
      <Switch aria-label="禁用的关" disabled />
    </Row>
    <Row label="分段控件">
      <SegmentedControl label="分段控件" options={OPTIONS} defaultValue="a" />
    </Row>
    <Row label="筛选标签">
      <Chip defaultSelected badge="12">
        选中
      </Chip>
      <Chip badge="3">没选</Chip>
      <Chip defaultSelected disabled>
        禁用
      </Chip>
      <Chip disabled>禁用</Chip>
    </Row>
    <ChoiceCards label="选项卡片" defaultValue="a" columns={3}>
      <ChoiceCard value="a" title="选中" description="说明文字" />
      <ChoiceCard value="b" title="没选" description="说明文字" />
      <ChoiceCard value="c" title="禁用" description="说明文字" disabled />
    </ChoiceCards>
    <DropZone onSelect={nothing} title="拖放区" description="说明文字" />
  </>
);

const TAGS = ["neutral", "brand", "success", "warning", "error", "info"] as const;
const ICON_TONES = ["brand", "neutral", "success", "warning", "info"] as const;

const Marks = () => (
  <>
    <Row label="头像">
      <Avatar name="文字" />
      <Avatar name="图标" icon={<Inbox />} />
      <Avatar name="角标" badge={<Badge count={3} />} />
      <Avatar name="在线" badge={<Badge tone="success" />} badgePosition="bottom" />
      <AvatarGroup max={2} total={12}>
        <Avatar name="甲" size="sm" />
        <Avatar name="乙" size="sm" />
      </AvatarGroup>
    </Row>
    <Row label="标签">
      {TAGS.map((tone) => (
        <Tag key={tone} tone={tone}>
          标签
        </Tag>
      ))}
      <Tag variant="outline">描边</Tag>
      <Badge count={3} />
      <Badge tone="brand" text="新" />
      <Badge tone="success" />
    </Row>
    <Row label="功能图标">
      {ICON_TONES.map((tone) => (
        <FeatureIcon key={tone} tone={tone} size="sm" icon={<Zap />} />
      ))}
    </Row>
    <Row label="状态图标">
      <StatusIcon tone="success" />
      <StatusIcon tone="error" />
      <StatusIcon tone="warning" />
      <StatusIcon tone="info" />
    </Row>
  </>
);

const Waiting = () => (
  <>
    <Row label="骨架屏">
      <SkeletonGroup className="flex items-center gap-3">
        <SkeletonBlock className="size-10 rounded-ui-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <SkeletonBlock className="h-4 w-60 rounded-ui-full" />
          <SkeletonBlock className="h-3 w-40 rounded-ui-full" />
        </div>
      </SkeletonGroup>
    </Row>
    <Row label="加载和进度">
      <Spinner />
      <Spinner tone="neutral" />
      <ProgressRing label="环形进度" value={40} />
      <ProgressBar label="进度条" value={40} className="w-60" />
    </Row>
  </>
);

const TABS = [
  { value: "a", label: "选中", badge: "12", content: null },
  { value: "b", label: "没选", badge: "3", content: null },
  { value: "c", label: "禁用", disabled: true, content: null },
];

const Navigation = () => (
  <>
    <Row label="链接">
      <Link href={NOWHERE}>文字里的</Link>
      <Link href={NOWHERE} variant="arrow">
        单独一行的
      </Link>
      <Link href={NOWHERE} variant="muted">
        次要的
      </Link>
    </Row>
    <Row label="面包屑">
      <Breadcrumb
        items={[
          { label: "第一级", href: NOWHERE },
          { label: "第二级", href: NOWHERE },
          { label: "这一页", href: NOWHERE },
        ]}
      />
    </Row>
    <Row label="标签页">
      <Tabs label="下划线" items={TABS} />
      <Tabs label="胶囊" variant="pill" items={TABS} />
    </Row>
    <Divider>带文字的分割线</Divider>
  </>
);

const Blocks = () => (
  <div className="grid grid-cols-1 items-start gap-5 ui-tablet:grid-cols-2">
    <Accordion defaultValue={["a"]}>
      <AccordionItem value="a" title="折叠面板，展开">
        里面的内容
      </AccordionItem>
      <AccordionItem value="b" title="折叠面板，收起">
        里面的内容
      </AccordionItem>
    </Accordion>
    <div className="flex flex-col gap-5">
      <Callout title="提示块">说明文字</Callout>
      <CodeBlock variant="single" code="const code = 1;" />
      <ul>
        <CheckItem>要点</CheckItem>
      </ul>
    </div>
  </div>
);

/** 头像、骨架屏、图标按钮的底现在各用各的颜色，不看放在哪种底上。每一对里右边的用 tokens 给这种底定的那一个 */
const Grays = () => (
  <Row label="灰底对比">
    <Pair now={<Avatar name="头像" />}>
      <span className="inline-flex size-10 items-center justify-center rounded-ui-full bg-(--ui-avatar-bg,var(--color-ui-brand-muted)) text-ui-lg font-ui-semibold text-ui-brand-text">
        头
      </span>
    </Pair>
    <Pair now={<SkeletonBlock className="size-10 animate-none rounded-ui-lg" />}>
      <SkeletonBlock className="size-10 animate-none rounded-ui-lg bg-(--ui-skeleton-bg)" />
    </Pair>
    <Pair now={<IconButton variant="subtle" icon={<Inbox />} label="现在的" />}>
      <IconButton
        variant="subtle"
        icon={<Inbox />}
        label="用变量的"
        className="bg-(--ui-skeleton-bg)"
      />
    </Pair>
  </Row>
);

const Pair = ({ now, children }: { now: ReactNode; children: ReactNode }) => (
  <span className="mr-4 flex gap-2">
    {now}
    {children}
  </span>
);

const PLAIN: Surface[] = ["page", "surface", "raised", "sunken"];

/** 图片上只放自己有底的：图片没有固定的深浅，字直接压上去看不清 */
const OnImage = () => (
  <>
    <Row label="按钮">
      <Button>主要</Button>
      <Button variant="secondary">次要</Button>
      <Button variant="secondary" loading>
        进行中
      </Button>
      <Button variant="secondary" disabled>
        禁用
      </Button>
    </Row>
    <Row label="图标按钮">
      <IconButton variant="elevated" icon={<Inbox />} label="白底" />
      <IconButton
        variant="elevated"
        icon={<Inbox />}
        label="3 条没看"
        badge={<Badge count={3} />}
      />
      <IconButton variant="subtle" icon={<Inbox />} label="浅底" />
      <IconButton variant="primary" icon={<Inbox />} label="主要" />
    </Row>
    <Row label="标签和头像">
      <Tag>标签</Tag>
      <Tag tone="brand">标签</Tag>
      <Badge text="新" />
      <Avatar name="头像" badge={<Badge count={3} />} />
      <FeatureIcon size="sm" icon={<Zap />} />
    </Row>
    <SearchField placeholder="搜索框" className="max-w-90" />
  </>
);

/** 品牌色、照片上的字是白的。有标题和说明的输入框、选项不往上放，要放就先放一张白色的卡片 */
const OnSolid = () => (
  <>
    <Buttons />
    <IconButtons />
    <Row label="链接">
      <Link href={NOWHERE}>文字里的</Link>
      <Link href={NOWHERE} variant="arrow">
        单独一行的
      </Link>
      <Link href={NOWHERE} variant="muted">
        次要的
      </Link>
    </Row>
    <Row label="头像和标签">
      <Avatar name="头像" />
      <Avatar name="头像" badge={<Badge count={3} />} />
      <Avatar name="头像" badge={<Badge tone="success" />} badgePosition="bottom" />
      <AvatarGroup max={2} total={12}>
        <Avatar name="甲" size="sm" />
        <Avatar name="乙" size="sm" />
      </AvatarGroup>
      <Tag>标签</Tag>
      <Tag tone="brand">标签</Tag>
      <Badge tone="brand" text="新" />
    </Row>
    <Row label="图标和加载">
      <FeatureIcon size="sm" icon={<Zap />} />
      <Spinner />
      <Spinner tone="neutral" />
    </Row>
    <SearchField placeholder="搜索框" className="max-w-90" />
  </>
);

/** 同样的一批控件放在七种底上，都不传颜色，自己跟着换 */
export function OnSurfacesMatrix() {
  return (
    <div className="flex flex-col gap-10">
      {PLAIN.map((surface) => (
        <Case key={surface} label={surfaceName(surface)}>
          <Swatch surface={surface} className="flex flex-col gap-5">
            <Buttons />
            <IconButtons />
            <Fields />
            <Choices />
            <Marks />
            <Waiting />
            <Navigation />
            <Blocks />
            <Grays />
          </Swatch>
        </Case>
      ))}
      {(["brand", "media"] as const).map((surface) => (
        <Case key={surface} label={surfaceName(surface)}>
          <Swatch surface={surface} className="flex flex-col gap-5">
            <OnSolid />
          </Swatch>
        </Case>
      ))}
      <Case label={surfaceName("image")}>
        <Swatch surface="image" className="flex flex-col gap-5">
          <OnImage />
        </Swatch>
      </Case>
    </div>
  );
}
