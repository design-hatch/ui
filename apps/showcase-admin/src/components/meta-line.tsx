import type { ReactNode } from "react";

/** 一行几段小字，例如编号、谁创建的，每段包一个 span。手机上挨近一些，中间加一点 */
export const MetaLine = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap gap-x-4 max-md:gap-x-1.5 max-md:[&>*+*]:before:mr-1.5 max-md:[&>*+*]:before:content-['·']">
    {children}
  </div>
);
