import { useWindowActive } from "../../stage/frame";
import { SmallWindow, type SmallWindowProps } from "../small-window";
import { Hosts, needsShell } from "./in-window";
import { useFocusAcrossScreens } from "./use-focus-across-screens";

/** 接上展示应用的小窗口，各屏只写中间的内容 */
export function InSmallWindow({ children, ...rest }: SmallWindowProps) {
  const active = useWindowActive();
  const frame = useFocusAcrossScreens();
  return (
    <SmallWindow ref={frame} active={active} onClose={needsShell} onMinimize={needsShell} {...rest}>
      {children}
      <Hosts />
    </SmallWindow>
  );
}
