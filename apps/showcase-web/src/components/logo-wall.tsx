import type { ReactNode } from "react";

export type LogoWallProps = {
  /** 标志上面的一句话，例如“这些团队每天都在用” */
  description?: string;
  /** 六个左右，先取得对方同意 */
  logos: readonly {
    name: string;
    /** 对方的标志，写好的图片，单色，高 24 到 32，例如 <img src="…" alt="远山" /> */
    image?: ReactNode;
    /** 没有标志图片时，用一个图标加名称占位 */
    icon?: ReactNode;
  }[];
};

/** 合作标志墙 LogoWall：放在首屏下面，说明谁在用。标志用同一种灰，不抢首屏的颜色 */
export function LogoWall({ description, logos }: LogoWallProps) {
  return (
    <div className="flex flex-col gap-4 ui-tablet:gap-6">
      {description && (
        <p className="text-center text-ui-md text-ui-text-secondary">{description}</p>
      )}
      <ul className="grid grid-cols-2 gap-4 ui-tablet:auto-cols-fr ui-tablet:grid-flow-col ui-tablet:grid-cols-none ui-tablet:gap-6">
        {logos.map(({ name, image, icon }) => (
          <li
            key={name}
            className="relative flex h-12 min-w-0 items-center justify-center gap-2 text-ui-xl font-ui-bold text-ui-text-tertiary"
          >
            {image ?? (
              <>
                {icon && (
                  <span aria-hidden className="inline-flex shrink-0 *:size-6">
                    {icon}
                  </span>
                )}
                <span className="truncate">{name}</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
