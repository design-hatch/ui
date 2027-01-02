import { Laptop, Monitor, Smartphone, TabletSmartphone } from "lucide-react";
import { DownloadButton } from "../../components/download-button";

export function DownloadButtonDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid max-w-140 gap-3 ui-tablet:grid-cols-2">
        <DownloadButton
          icon={<Laptop />}
          platform="Mac"
          requirement="macOS 14 及以上"
          href="#download-button"
        />
        <DownloadButton
          icon={<Monitor />}
          platform="Windows"
          requirement="Windows 10 及以上"
          href="#download-button"
        />
        <DownloadButton
          icon={<Smartphone />}
          platform="iPhone 和 iPad"
          requirement="iOS 17 及以上"
          href="https://example.com"
          external
        />
        <DownloadButton
          icon={<TabletSmartphone />}
          platform="Android"
          requirement="Android 10 及以上"
          href="#download-button"
        />
      </div>
      <DownloadButton
        icon={<Monitor />}
        platform="Windows"
        requirement="Windows 10 及以上，64 位，需要 2 GB 可用空间"
        href="#download-button"
        className="w-60"
      />
    </div>
  );
}
