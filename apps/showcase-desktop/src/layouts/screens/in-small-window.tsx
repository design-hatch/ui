import { SmallWindow, type SmallWindowProps } from "../small-window";
import { Hosts, needsShell } from "./in-window";

/** 接上展示应用的小窗口，各屏只写中间的内容 */
export const InSmallWindow = ({ children, ...rest }: SmallWindowProps) => (
  <SmallWindow onClose={needsShell} onMinimize={needsShell} {...rest}>
    {children}
    <Hosts toastBottom={24} />
  </SmallWindow>
);
