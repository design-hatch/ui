import { Clock, MapPin, Star, Users } from "lucide-react";
import { ActionTarget, stretched } from "@ui/web/action-target";
import { Avatar } from "@ui/web/avatar";
import { FeatureIcon } from "@ui/web/feature-icon";
import { IconButton } from "@ui/web/icon-button";
import { ListRow } from "@ui/web/list-row";
import { Tag } from "@ui/web/tag";
import { White } from "../../row";

const title = "text-ui-lg font-ui-semibold text-ui-text-primary";
const note = "text-ui-md text-ui-text-secondary";

export function ListRowDemo() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 ui-tablet:grid-cols-2">
      <White>
        <ul className="flex flex-col gap-5">
          <ListRow as="li" leading={<FeatureIcon icon={<Clock />} size="sm" />}>
            <p className={title}>12月26日 14:00</p>
            <p className={note}>提前十分钟可以进</p>
          </ListRow>
          <ListRow as="li" leading={<FeatureIcon icon={<MapPin />} size="sm" />}>
            <p className={title}>线上</p>
          </ListRow>
          <ListRow
            as="li"
            leading={<FeatureIcon icon={<Users />} />}
            className="items-start gap-4"
            classNames={{ content: "gap-1" }}
          >
            <p className={title}>图标和第一行对齐</p>
            <p className={note}>
              说明很长时照样换行，图标停在上面不动。间隔、留白和对齐都用类名改，左、中、右放什么由页面定。
            </p>
          </ListRow>
        </ul>
      </White>
      <White>
        <div className="flex flex-col gap-5">
          <ListRow leading={<Avatar name="周宁" />} trailing={<Tag tone="brand">讲师</Tag>}>
            <p className={title}>周宁</p>
            <p className={note}>产品负责人</p>
          </ListRow>
          <ListRow
            leading={<Avatar name="林晓" />}
            trailing={<span className={note}>12月18日</span>}
          >
            <p className={title}>林晓</p>
          </ListRow>
          <ListRow
            leading={<Avatar name="陈默" />}
            trailing={
              <IconButton
                icon={<Star />}
                label="收藏"
                size="sm"
                tooltip={false}
                className="relative z-1"
              />
            }
            className="relative rounded-ui-xl"
          >
            <p className={title}>
              <ActionTarget href="#list-row" className={`${stretched} after:rounded-ui-xl`}>
                整行是一个链接
              </ActionTarget>
            </p>
            <p className={note}>右边的收藏单独点</p>
          </ListRow>
        </div>
      </White>
    </div>
  );
}
