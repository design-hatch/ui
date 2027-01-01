import { Avatar } from "@ui/admin/avatar";
import { NameCell } from "@ui/admin/table-cells";

type Props = { name: string; /** 例如邮箱、部门 */ description?: string; src?: string };

/** 表格里的人：头像、姓名，下面一行小字 */
export const PersonCell = ({ name, description, src }: Props) => (
  <NameCell
    leading={<Avatar name={name} image={src} size="sm" />}
    description={description}
    classNames={{ title: "font-ui-regular" }}
  >
    {name}
  </NameCell>
);
