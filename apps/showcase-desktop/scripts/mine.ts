import { chromes, describeTicket, reclaim, ROOT, tickets } from "./chrome.ts";

// 看这套脚本开的无界面 Chrome：谁在用、有没有开它的脚本已经退出了、还没关掉的。
//   node scripts/mine.ts          只列出来
//   node scripts/mine.ts --kill   关掉没人管的，按进程号，正在用的不动
// 只认数据目录在 /private/tmp/ui-desktop-chrome/ 下的，别的会话自己开的 Chrome 不会碰。

const kill = process.argv.includes("--kill");
const all = tickets();
const using = all.filter(({ gone }) => !gone);
const isUsed = (dir: string) => using.some((ticket) => ticket.dir === dir);
/** 开它的脚本没了：父进程变成 1，或者号已经收回了 */
const orphans = chromes().filter(({ parent, dir }) => parent === 1 || !isUsed(dir));

console.log(using.length ? `正在用或排队的 ${using.length} 个：` : "没有正在用的");
for (const ticket of using) console.log(`  ${describeTicket(ticket)}`);

console.log(orphans.length ? `没人管的 Chrome ${orphans.length} 个：` : "没有没人管的 Chrome");
for (const { pid, running, dir } of orphans) {
  console.log(`  进程 ${pid}，开了 ${running}，${dir}${kill ? "，关掉了" : ""}`);
  if (kill) process.kill(pid, "SIGKILL");
}

const leftovers = all.filter(({ gone }) => gone);
if (kill) for (const ticket of leftovers) reclaim(ticket);
if (leftovers.length)
  console.log(`${kill ? "收回了" : "可以收回"} ${leftovers.length} 个没还的号，在 ${ROOT}`);
if (!kill && (orphans.length || leftovers.length)) console.log("加上 --kill 清理");
