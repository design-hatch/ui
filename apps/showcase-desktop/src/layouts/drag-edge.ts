// 拖到边上时自动滚动，不依赖界面，测试直接加载这个文件

/** 离边多近开始滚，和最快每帧滚多少，单位像素 */
const NEAR = 48;
const FASTEST = 14;

/**
 * 每帧滚多少：光标在 start 和 end 之间时是 0，越靠边越快，出了边是最快。
 * 负数往前滚。地方太窄、两边都算近时，往近的那一边滚
 */
export function edgeSpeed(at: number, start: number, end: number): number {
  const near = Math.min(NEAR, (end - start) / 2);
  const speed = (distance: number) =>
    distance >= near ? 0 : Math.ceil((1 - Math.max(distance, 0) / near) * FASTEST);
  return speed(end - at) - speed(at - start);
}
