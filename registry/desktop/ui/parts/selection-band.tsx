import type { Rect } from "@/components/ui/parts/list-geometry";

/** 框选的框。放在 body 里面，跟着内容一起滚 */
export const SelectionBand = ({ rect }: { rect: Rect }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute z-2 border border-ui-border-selected bg-ui-brand-solid/10"
    style={rect}
  />
);
