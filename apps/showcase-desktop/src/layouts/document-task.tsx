import { TaskItem } from "@tiptap/extension-list";
import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { Checkbox } from "@/components/ui/checkbox";

/** 待办里的一条，前面是能勾的复选 */
function TaskLine({ node, updateAttributes }: ReactNodeViewProps) {
  const checked = !!node.attrs["checked"];
  return (
    <NodeViewWrapper className="flex items-start gap-2.5">
      <span contentEditable={false} className="flex h-6 items-center">
        <Checkbox
          checked={checked}
          onCheckedChange={(next) => updateAttributes({ checked: next })}
          aria-label={node.textContent || "空的一条"}
        />
      </span>
      <NodeViewContent
        className={checked ? "min-w-0 flex-1 text-ui-text-tertiary line-through" : "min-w-0 flex-1"}
      />
    </NodeViewWrapper>
  );
}

export const DocumentTask = TaskItem.extend({
  addNodeView: () => ReactNodeViewRenderer(TaskLine, { as: "li" }),
}).configure({ nested: true });
