import { LogoWall } from "@/components/ui/logo-wall";
import { LOGOS } from "../../samples/home";

export function LogoWallDemo() {
  return <LogoWall description="这些团队每天都在用" logos={LOGOS} />;
}
