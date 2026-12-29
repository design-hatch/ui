import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { CookieConsent, type CookieConsentProps } from "@/components/ui/cookie-consent";
import { Row } from "../../row";

const OPTIONS = [
  { value: "analytics", label: "统计", description: "了解哪些页面有用，不记录身份" },
  { value: "marketing", label: "营销", description: "推荐和你有关的内容" },
];

/** 点了才出现在页面底部。放在页面最前面，按 Tab 先到它，和真的页面一样 */
export function CookieConsentDemo() {
  const [view, setView] = useState<CookieConsentProps<string>["view"]>("simple");
  const [open, setOpen] = useState(false);
  const [allowed, setAllowed] = useState<string[]>();
  const [host, setHost] = useState<HTMLElement>();
  useEffect(() => {
    const first = document.createElement("div");
    document.body.prepend(first);
    setHost(first);
    return () => first.remove();
  }, []);
  const show = (next: typeof view) => () => {
    setView(next);
    setOpen(true);
  };
  return (
    <div className="flex flex-col gap-4">
      <Row label="第一次访问">
        <Button variant="elevated" onClick={show("simple")}>
          打开简要
        </Button>
      </Row>
      <Row label="从页脚重新打开">
        <Button variant="elevated" onClick={show("detail")}>
          Cookie 设置
        </Button>
      </Row>
      <Row label="选了什么">
        <output className="text-ui-text-primary">
          {allowed ? ["必要", ...allowed].join("、") : "还没有选"}
        </output>
      </Row>
      {host &&
        createPortal(
          <CookieConsent
            open={open}
            view={view}
            options={OPTIONS}
            value={allowed}
            onDecide={(next) => {
              setAllowed(next);
              setOpen(false);
            }}
          />,
          host,
        )}
    </div>
  );
}
