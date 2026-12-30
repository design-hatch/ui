import { EntryGrid } from "@ui/mobile-soft/entry-grid";
import { MapPinIcon } from "@ui/mobile-soft/icons";
import {
  BellIcon,
  CalendarIcon,
  FolderIcon,
  GridIcon,
  ImagesIcon,
  ScanIcon,
  StarIcon,
  TicketIcon,
  UsersIcon,
} from "../../../sample-icons";
import { Section } from "../../../section";

const nothing = () => {};
const PLAN = { icon: CalendarIcon, label: "日程", onPress: nothing };
const FILES = { icon: FolderIcon, label: "文件", onPress: nothing };
const ALBUM = { icon: ImagesIcon, label: "相册", onPress: nothing };
const STARS = { icon: StarIcon, label: "收藏", onPress: nothing };
const CARDS = { icon: TicketIcon, label: "卡券", onPress: nothing };
const FAMILY = { icon: UsersIcon, label: "家人", onPress: nothing };
const SCAN = { icon: ScanIcon, label: "扫一扫", onPress: nothing };
const ALL = { icon: GridIcon, label: "全部", onPress: nothing };

export function EntryGridDemo() {
  return (
    <Section title="宫格入口">
      <EntryGrid
        items={[
          PLAN,
          { ...FILES, unread: 3 },
          { ...ALBUM, unread: true },
          { ...STARS, disabled: true },
        ]}
      />
      <EntryGrid columns={5} items={[PLAN, FILES, ALBUM, STARS, ALL]} />
      <EntryGrid items={[PLAN, FILES, ALBUM, STARS, CARDS, FAMILY, SCAN, ALL]} />
      <EntryGrid
        columns={5}
        items={[
          PLAN,
          FILES,
          ALBUM,
          STARS,
          { icon: BellIcon, label: "提醒", onPress: nothing },
          CARDS,
          FAMILY,
          { icon: MapPinIcon, label: "常用地址", onPress: nothing },
        ]}
      />
    </Section>
  );
}
