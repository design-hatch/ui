import { Tag } from "@/components/ui/tag";
import { KIND_TONES, type Task } from "./task";

/** 任务的标签：什么类别，要不要优先 */
export const TaskTags = ({ task: { kind, urgent } }: { task: Task }) => (
  <>
    <Tag size="sm" tone={KIND_TONES[kind]}>
      {kind}
    </Tag>
    {urgent && (
      <Tag size="sm" tone="warning">
        优先
      </Tag>
    )}
  </>
);
