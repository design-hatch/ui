/** 例如“08:30” */
export const formatClock = (time: Date) =>
  [time.getHours(), time.getMinutes()].map((part) => String(part).padStart(2, "0")).join(":");
