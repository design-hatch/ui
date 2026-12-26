import type { ReactNode } from "react";
import { DownloadButton, type DownloadButtonProps } from "@/components/ui/download-button";
import { cx, pageWidth } from "@/components/ui/lib";
import { Link } from "@/components/ui/link";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { type Feature, PlainFeatures } from "./blocks/features";
import { Questions, type QuestionsProps } from "./blocks/questions";
import { SitePage } from "./site-page";

/** 一种设备的安装包。站内的文件要写 download，不然会被路由库当成页面打开 */
export type Installer = DownloadButtonProps & { system: "mac" | "windows" | "ios" | "android" };

/** 官网 · 下载：电脑上放全部设备和二维码；手机上只放手机版，正在用的那种排在前面 */
export function Download({
  header,
  installers,
  system,
  qrCode,
  version,
  screenshot,
  benefits,
  questions,
  contact,
}: {
  header?: Partial<SiteHeaderProps>;
  installers: readonly Installer[];
  /** 访客用的是哪种设备，由项目在服务端从 User-Agent 看出来，认不出就不写 */
  system?: Installer["system"];
  /** 写好的 <QrCode>，手机上不显示 */
  qrCode: ReactNode;
  version: { label: string; href: string };
  /** 手机截图 */
  screenshot: ReactNode;
  benefits: readonly Feature[];
  questions: QuestionsProps["items"];
  contact: { label: string; href: string };
}) {
  const matched = installers.filter((item) => item.system === system);
  const sorted = [...matched, ...installers.filter((item) => !matched.includes(item))];
  return (
    <SitePage header={header}>
      <section className="pt-8 pb-12 ui-tablet:py-16 ui-desktop:pb-20">
        <div
          className={cx(
            pageWidth,
            "flex flex-col gap-6 ui-tablet:gap-12 ui-desktop:flex-row ui-desktop:items-center ui-desktop:justify-between ui-desktop:gap-20",
          )}
        >
          <div className="flex flex-col gap-6 ui-tablet:gap-8 ui-desktop:w-140">
            <div className="flex flex-col gap-4">
              <h1 className="text-ui-5xl leading-ui-tight font-bold ui-desktop:text-ui-6xl">
                电脑和手机
                <br className="ui-tablet:hidden" />
                都能用
              </h1>
              <p className="text-ui-lg text-pretty text-ui-text-secondary ui-tablet:text-ui-xl">
                登录同一个账号，内容自动同步，换设备也能接着写。
              </p>
            </div>
            <ul className="grid gap-3 ui-tablet:grid-cols-2">
              {sorted.map(({ system: kind, ...item }) => (
                <li
                  key={item.href}
                  className={cx(
                    "flex *:w-full",
                    (kind === "mac" || kind === "windows") && "max-ui-tablet:hidden",
                  )}
                >
                  <DownloadButton {...item} />
                </li>
              ))}
            </ul>
            <p className="text-ui-md text-ui-text-secondary ui-tablet:hidden">
              电脑版请在电脑上打开本页下载。
            </p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-md text-ui-text-secondary">
              {version.label}
              <Link variant="arrow" href={version.href}>
                更新日志
              </Link>
            </p>
          </div>
          <div className="flex items-center justify-center gap-10 ui-desktop:justify-end">
            <div className="max-ui-tablet:hidden">{qrCode}</div>
            {screenshot}
          </div>
        </div>
      </section>
      <PlainFeatures title="装上以后更顺手" items={benefits} />
      <Questions joined title="常见问题" items={questions} contact={contact} />
    </SitePage>
  );
}
