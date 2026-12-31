import { useState } from "react";
import { formatDay } from "@ui/base-native/date";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Picker, type PickerNode, type PickerTime } from "@ui/mobile-soft/picker";
import { SelectField } from "@ui/mobile-soft/select-field";
import { Switch } from "@ui/mobile-soft/switch";
import { CalendarIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const option = (name: string) => ({ value: name, label: name });
const CITIES = ["杭州", "南京", "上海", "苏州", "宁波", "合肥", "福州", "厦门"].map(option);

/** 三级和两级的示例，每一支的级数一样 */
const regions = (tree: Record<string, Record<string, string[]>>): PickerNode[] =>
  Object.entries(tree).map(([province, cities]) => ({
    ...option(province),
    children: Object.entries(cities).map(([city, districts]) => ({
      ...option(city),
      children: districts.map(option),
    })),
  }));
const REGIONS = regions({
  上海市: { 市辖区: ["黄浦区", "徐汇区", "长宁区", "静安区"] },
  江苏省: { 南京市: ["玄武区", "秦淮区", "建邺区"], 苏州市: ["姑苏区", "吴中区", "相城区"] },
  浙江省: {
    杭州市: ["上城区", "拱墅区", "西湖区", "滨江区"],
    宁波市: ["海曙区", "江北区", "鄞州区"],
    温州市: ["鹿城区", "龙湾区", "瓯海区", "洞头区", "永嘉县"],
    嘉兴市: ["南湖区", "秀洲区"],
  },
  安徽省: { 合肥市: ["瑶海区", "庐阳区", "蜀山区"] },
  福建省: { 福州市: ["鼓楼区", "台江区"], 厦门市: ["思明区", "湖里区", "集美区"] },
});
const TWO_LEVELS = REGIONS.map(({ children = [], ...province }) => ({
  ...province,
  children: children.map(({ value, label }) => ({ value, label })),
}));

const two = (number: number) => String(number).padStart(2, "0");
const timeText = ({ hour, minute }: PickerTime) => `${two(hour)}:${two(minute)}`;

type Open = "city" | "time" | "datetime" | "region" | "province" | null;

export function PickerDemo() {
  const [open, setOpen] = useState<Open>(null);
  const [exact, setExact] = useState(false);
  const [city, setCity] = useState("上海");
  const [time, setTime] = useState<PickerTime>();
  const [date, setDate] = useState<Date>();
  const [region, setRegion] = useState(["浙江省", "温州市", "瓯海区"]);
  const [province, setProvince] = useState<string[]>([]);
  const sheet = (name: Open) => ({ visible: open === name, onClose: () => setOpen(null) });
  const field = (name: Open) => ({ open: open === name, onPress: () => setOpen(name) });
  const minuteStep = exact ? 1 : 5;

  return (
    <Section title="选择器">
      <SelectField label="城市" value={city} {...field("city")} testID="picker-city" />
      <SelectField label="开始时间" value={time ? timeText(time) : ""} {...field("time")} />
      <SelectField
        label="日期和时间"
        icon={CalendarIcon}
        helper="今天起一年内，现在以后的时间"
        value={
          date
            ? `${formatDay(date)} ${timeText({ hour: date.getHours(), minute: date.getMinutes() })}`
            : ""
        }
        {...field("datetime")}
      />
      <ListGroup>
        <ListItem
          title="分钟精确到 1 分"
          trailing={<Switch label="分钟精确到 1 分" value={exact} onValueChange={setExact} />}
        />
      </ListGroup>
      <SelectField label="地区" value={region.join(" ")} {...field("region")} />
      <SelectField label="省市，只有两级" value={province.join(" ")} {...field("province")} />

      <Picker
        type="list"
        title="选择城市"
        options={CITIES}
        value={city}
        onConfirm={setCity}
        {...sheet("city")}
      />
      <Picker
        type="time"
        title="选择时间"
        minuteStep={minuteStep}
        value={time}
        onConfirm={setTime}
        {...sheet("time")}
      />
      <Picker
        type="datetime"
        title="选择日期和时间"
        minuteStep={minuteStep}
        min={new Date()}
        value={date}
        onConfirm={setDate}
        {...sheet("datetime")}
      />
      <Picker
        type="cascade"
        title="选择地区"
        labels={["省", "市", "区"]}
        options={REGIONS}
        value={region}
        onConfirm={setRegion}
        {...sheet("region")}
      />
      <Picker
        type="cascade"
        title="选择省市"
        labels={["省", "市"]}
        options={TWO_LEVELS}
        value={province}
        onConfirm={setProvince}
        {...sheet("province")}
      />
    </Section>
  );
}
