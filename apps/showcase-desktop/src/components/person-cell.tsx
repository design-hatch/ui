import { Avatar } from "@ui/desktop/avatar";

export type PersonCellProps = { name: string; src?: string };

/** 人这一格 PersonCell：表格里的头像和姓名，写在列的 render 里 */
export const PersonCell = ({ name, src }: PersonCellProps) => (
  <>
    <Avatar size="sm" name={name} image={src} />
    {/* 不能选的行里字自己换颜色，不跟着头像再淡一次 */}
    <span data-plain className="truncate">
      {name}
    </span>
  </>
);
