import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { cx, focusEdge } from "@ui/desktop/lib";
import { toast } from "@ui/desktop/toast";
import { Tooltip } from "@ui/desktop/tooltip";
import { BrandLogo } from "../components/brand-logo";
import { LinkButton } from "./link-button";
import { useHere } from "./use-here";

export type AboutProps = {
  /** 应用的名称 */
  name: string;
  /** 例如 2.4.0（1024） */
  version: string;
  /** 例如 © 2026 应用名 */
  copyright: string;
  /** 有新版本时打开更新的窗口，返回 true；已经是最新的返回 false；没查成就抛出错误 */
  onCheck: () => Promise<boolean>;
  /** 更新说明、开源许可这些，点了由外面打开 */
  links: readonly { label: string; onOpen: () => void }[];
};

/** 关于。点版本号可以复制，反馈问题时用 */
export function About({ name, version, copyright, onCheck, links }: AboutProps) {
  const [checking, setChecking] = useState(false);
  const here = useHere();

  const check = async () => {
    setChecking(true);
    try {
      if (!(await onCheck()) && here.current) toast.success("已经是最新版本");
    } catch {
      if (here.current) toast.error("没有检查成功，请检查网络后重试");
    }
    setChecking(false);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(version);
      toast.success("已复制版本号");
    } catch {
      toast.error("没有复制成功，请重试");
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 p-6">
      <BrandLogo size={72} />
      <div className="flex max-w-full flex-col items-center gap-1 text-center">
        <h1 className="max-w-full text-ui-2xl leading-ui-tight font-ui-bold wrap-anywhere">
          {name}
        </h1>
        <Tooltip label="复制版本号" placement="bottom">
          <button
            type="button"
            onClick={() => void copy()}
            className={cx(
              "cursor-default rounded-ui-sm text-ui-sm text-ui-text-secondary transition-colors duration-ui-fast hover:text-ui-text-primary",
              focusEdge,
            )}
          >
            版本 {version}
          </button>
        </Tooltip>
      </div>
      <Button variant="secondary" loading={checking} onClick={() => void check()}>
        检查更新
      </Button>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {links.map(({ label, onOpen }) => (
          <LinkButton key={label} onClick={onOpen}>
            {label}
          </LinkButton>
        ))}
      </div>
      <p className="text-ui-xs text-ui-text-tertiary">{copyright}</p>
    </div>
  );
}
