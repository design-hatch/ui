import { useRouter } from "expo-router";
import { toast } from "@/components/ui/toast";
import { AboutPage } from "../../layouts/about";
import { useNetwork } from "../../sample-app/network";
import { soon } from "../../soon";

export default function AboutScreen() {
  const router = useRouter();
  const { request } = useNetwork();
  return (
    <AboutPage
      appName="示例应用"
      version="2.4.0"
      email="help@example.com"
      notices={["© 2026 公司名称", "备案号"]}
      onBack={router.back}
      onUpdate={async () => {
        const task = toast.loading("正在检查…");
        await request("update").then(
          () => task.success("已经是最新版本"),
          () => task.error("没有检查成功，请重试"),
        );
      }}
      onOpenAgreement={soon}
      onContact={() => router.push("/sample/help/feedback")}
    />
  );
}
