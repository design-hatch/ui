import { open } from "./browser.ts";
import { fail, fileName, readArgs, show } from "./showcase.ts";

// 截展示应用的图，一样一张：
//   node scripts/shot.ts --out /tmp/图 button dialog layout:主窗口_双栏
//   node scripts/shot.ts --out /tmp/图 --scheme both --platform both --inactive title-bar
// 组件截示例那一块的整块高度，整屏按画板的大小。还可以写 --port 5201、--size 720x480。
// --scale 是屏幕几倍，默认 2；Windows 的 125% 写 1.25，描边画多宽、虚不虚都和真的屏幕一样。
// 控制台有报错时打印出来并以 1 退出，图照样存。

const { subjects, looks, base, out, size, scale } = readArgs();
if (!out) fail("用 --out 写图存到哪个目录");
if (!subjects.length) fail("后面写要截的：组件名，或 layout:<屏名>");

const page = await open(undefined, { ...(scale && { scale }) });
for (const subject of subjects)
  for (const look of looks) {
    const path = `${out}/${fileName(subject, look)}.png`;
    const problems: string[] = [];
    try {
      const clip = await show(page, base, subject, look, size);
      await page.screenshot({ path, ...(clip && { clip }) });
      console.log(path);
    } catch (error) {
      problems.push(`没截到，${(error as Error).message}`);
    }
    problems.push(...page.errors.splice(0));
    if (!problems.length) continue;
    process.exitCode = 1;
    console.error([`${fileName(subject, look)}：`, ...problems].join("\n  "));
  }
await page.close();
