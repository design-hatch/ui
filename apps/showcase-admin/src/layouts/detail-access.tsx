import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { Table } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { type Permission, PERMISSIONS } from "./detail-members";
import { type ContentDetailModel, VISIBILITIES, type Visibility } from "./use-content-detail";

const NOTES: Record<Visibility, string> = {
  全公司: "组织里的人都能查看，成员按各自的权限编辑。",
  本部门: "负责人所在部门的人和成员能查看。",
  仅成员: "只有加进来的成员能查看。",
};

const ABILITIES: readonly { name: string; from: Permission }[] = [
  { name: "查看内容和附件", from: "可查看" },
  { name: "发表评论", from: "可查看" },
  { name: "修改内容", from: "可编辑" },
  { name: "启用和停用", from: "可编辑" },
  { name: "添加和移除成员", from: "可管理" },
  { name: "删除内容", from: "可管理" },
];

/** 权限：谁能看到，每种权限能做什么 */
export const DetailAccess = ({ detail }: { detail: ContentDetailModel }) => (
  <>
    <Card title="可见范围">
      <RadioGroup
        aria-label="可见范围"
        value={detail.visibility}
        onValueChange={(next) => {
          detail.setVisibility(next);
          toast.success(`可见范围已改成“${next}”`);
        }}
      >
        {VISIBILITIES.map((one) => (
          <Radio key={one} value={one} description={NOTES[one]}>
            {one}
          </Radio>
        ))}
      </RadioGroup>
    </Card>
    <Card title="每种权限能做什么">
      <Table
        label="每种权限能做什么"
        bare
        columns={[
          { key: "name", title: "操作", render: ({ name }) => name },
          ...PERMISSIONS.map((permission) => ({
            key: permission,
            title: permission,
            width: 136,
            render: ({ from }: (typeof ABILITIES)[number]) =>
              // 从左到右权限越来越小，右边能做的左边都能做
              PERMISSIONS.indexOf(permission) <= PERMISSIONS.indexOf(from) ? (
                <span className="text-ui-success-text">
                  <Check size={16} />
                  <span className="sr-only">能</span>
                </span>
              ) : (
                <span className="text-ui-text-tertiary">
                  <span aria-hidden>—</span>
                  <span className="sr-only">不能</span>
                </span>
              ),
          })),
        ]}
        rows={ABILITIES}
        rowKey={({ name }) => name}
      />
    </Card>
  </>
);
