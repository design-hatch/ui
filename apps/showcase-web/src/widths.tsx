import { useState } from "react";
import { cx } from "@ui/web/lib";
import { Link } from "@ui/web/link";

const WIDTHS = [
  { label: "手机 375", width: 375 },
  { label: "平板 768", width: 768 },
  { label: "桌面 1440", width: 1440 },
];

/** 用固定宽度的框打开页面，断点按框的宽度算，和设计稿并排对照 */
export function Widths({ name }: { name: string }) {
  const [width, setWidth] = useState(375);
  return (
    <div className="flex h-dvh flex-col ground-ui-sunken bg-ui-bg-sunken">
      <div className="flex shrink-0 flex-wrap items-center gap-4 ground-ui-raised bg-ui-bg-raised px-6 py-3 text-ui-md">
        <Link href="/layouts" variant="muted">
          回到目录
        </Link>
        <span className="font-ui-semibold">{name}</span>
        <div className="ml-auto flex gap-2">
          {WIDTHS.map((item) => (
            <button
              key={item.width}
              type="button"
              aria-pressed={width === item.width}
              onClick={() => setWidth(item.width)}
              className={cx(
                "rounded-ui-full px-3 py-1 text-ui-text-secondary aria-pressed:bg-ui-brand-muted aria-pressed:font-ui-medium aria-pressed:text-ui-brand-text",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-x-auto">
        <iframe
          title={name}
          src={`/layout/${encodeURIComponent(name)}`}
          className="mx-auto block h-full bg-ui-bg-page"
          style={{ width }}
        />
      </div>
    </div>
  );
}
