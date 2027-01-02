// 工具栏放不下时，哪几个收进“更多”。图标按钮的宽由界面量了传进来，“更多”和它一样宽。
// 不依赖界面，测试直接加载这个文件

/** 同一组里两个按钮之间 */
const GAP = 2;
/** 白底的四边 */
const PADDING = 4;
/** 组和组之间：左右各 8，中间一条线 */
const DIVIDER = 17;
/** 悬浮工具条的左右内边距，和“更多”前面的间隔 */
const EDGE = 8;

/**
 * 从前往后放，放得下几个。全放得下时不用“更多”；放不下时先给它留 more 那么宽，再从最后一个往前收。
 * “更多”和一个按钮一样宽，一收就是两个以上；一共只有一个时，换成它也省不出地方，照样放着
 */
function countThatFit(widths: readonly number[], room: number, more: number): number {
  const alone = widths.length === 1 && more > 0;
  if (alone || widths.reduce((sum, width) => sum + width, 0) <= room) return widths.length;
  let left = room - more;
  const first = widths.findIndex((width) => (left -= width) < 0);
  return first < 0 ? widths.length : first;
}

export type Room = {
  /** 工具能用多宽 */
  room: number;
  /** 一个图标按钮多宽 */
  button: number;
};

/** 标题行右边的一组工具，放在 room 这么宽的地方。pinned 的一直留着，排在“更多”后面 */
export function fitTools<Tool extends { pinned?: boolean }>(
  tools: readonly Tool[],
  { room, button }: Room,
) {
  const pinned = tools.filter((tool) => tool.pinned);
  const rest = tools.filter((tool) => !tool.pinned);
  const each = button + GAP;
  const count = countThatFit(
    rest.map(() => each),
    room - (2 * PADDING - GAP) - pinned.length * each,
    each,
  );
  return { shown: rest.slice(0, count), hidden: rest.slice(count), pinned };
}

/**
 * 悬浮工具条的几组工具。每组自己的内容（例如段落样式）一直留着，room 是去掉它们以后还有多宽。
 * always 是“更多”里本来就有东西，它一直在
 */
export function fitGroups<Tool, Group extends { tools?: readonly Tool[]; content?: unknown }>(
  groups: readonly Group[],
  { room, button }: Room,
  always = false,
) {
  const used = groups.filter(({ tools, content }) => tools?.length || content);
  const more = button + EDGE;
  let fixed = 2 * EDGE + (always ? more : 0);
  const tools = used.flatMap(({ tools = [], content }, at) => {
    const line = at > 0 ? DIVIDER : 0;
    if (content) fixed += line;
    return tools.map((tool, index) => ({
      tool,
      at,
      width: button + (index > 0 || content ? GAP : line),
    }));
  });
  const count = countThatFit(
    tools.map(({ width }) => width),
    room - fixed,
    always ? 0 : more,
  );
  return {
    /** 一组里的工具全收起来了，又没有自己的内容，这一组和它的线都不画 */
    groups: used
      .map((group, index) => ({
        group,
        tools: tools.slice(0, count).flatMap(({ tool, at }) => (at === index ? [tool] : [])),
      }))
      .filter(({ group, tools }) => tools.length > 0 || group.content),
    hidden: tools.slice(count).map(({ tool }) => tool),
  };
}
