import type { ReactNode } from "react";
import { Badge } from "@ui/mobile-soft/badge";
import { ChevronRightIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { ListRow } from "@ui/mobile-soft/list";
import { Text } from "@ui/mobile-soft/text";

type UnreadRowProps = {
  leading: ReactNode;
  title: string;
  description?: string;
  /** 数字显示条数，true 只显示圆点 */
  unread: number | true;
  onPress: () => void;
};

/** 未读的一行：标题加粗，箭头前面放徽标 */
export function UnreadRow({ leading, title, description, unread, onPress }: UnreadRowProps) {
  const chevronColor = useColor("text-tertiary");
  return (
    <ListRow
      leading={leading}
      trailing={
        <>
          <Badge
            count={unread === true ? undefined : unread}
            accessibilityLabel={unread === true ? "未读" : `${unread} 条未读`}
          />
          <ChevronRightIcon size={20} color={chevronColor} />
        </>
      }
      tall={description !== undefined}
      onPress={onPress}
    >
      <Text numberOfLines={1} className="text-soft-lg font-semibold text-soft-text-primary">
        {title}
      </Text>
      {description !== undefined && (
        <Text numberOfLines={1} className="text-soft-sm text-soft-text-secondary">
          {description}
        </Text>
      )}
    </ListRow>
  );
}
