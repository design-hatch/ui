import { Link } from "@/components/ui/link";
import { Table } from "@/components/ui/table";

const code = (text: string) => <code className="font-ui-mono">{text}</code>;

export function TableDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Table
        label="各套餐的用量上限"
        className="max-w-200"
        columns={[
          { title: "套餐" },
          { title: "成员上限", align: "end" },
          { title: "存储空间", align: "end" },
          { title: "历史记录", align: "end" },
        ]}
        rows={[
          ["免费版", "5 人", "2 GB", "30 天"],
          ["团队版", "50 人", "200 GB", "1 年"],
          ["企业版", "不限", "按需", "不限"],
        ]}
      />
      <Table
        label="创建文档的参数"
        className="max-w-200"
        columns={[
          { title: "参数" },
          { title: "类型" },
          { title: "说明", width: 3 },
          { title: "默认值" },
        ]}
        rows={[
          [code("title"), "字符串", "文档的标题，最多 120 个字。不写时取正文的第一行。", ""],
          [
            code("folder_id"),
            "字符串",
            <>
              放进哪个文件夹，编号在 <Link href="#table">文件夹列表</Link>
              里查。不写时放在“我的文档”，只有自己看得到，要给别人看还得再分享一次。
            </>,
            null,
          ],
          [code("notify"), "布尔值", "建好以后要不要通知成员。", code("false")],
        ]}
      />
      <Table
        label="每个季度的用量"
        className="max-w-200"
        columns={[
          { title: "地区" },
          ...["第一季度", "第二季度", "第三季度", "第四季度", "全年", "比去年", "占比"].map(
            (title) => ({ title, align: "end" as const }),
          ),
        ]}
        rows={[
          ["华东", "1,240", "1,310", "1,480", "1,620", "5,650", "+18%", "46%"],
          ["华南", "860", "910", "930", "1,020", "3,720", "+9%", "30%"],
          ["西南", "640", "700", "720", "870", "2,930"],
        ]}
      />
    </div>
  );
}
