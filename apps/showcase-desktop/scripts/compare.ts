import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { COMPONENTS } from "./boards.ts";
import { open } from "./browser.ts";
import { drawDifference, drawTogether } from "./pictures.ts";
import { fail, fileName, readArgs, show } from "./showcase.ts";

// 截图和设计稿拼成一张，左边设计稿，右边现在的样子：
//   node scripts/compare.ts --out /tmp/图 button              存成 button-对照.png
//   node scripts/compare.ts --out /tmp/图 layout:主窗口_双栏   另存一张 主窗口_双栏-差异.png，打印差多少
// 设计稿的图在环境变量 DESKTOP_SPECS 指的目录里，也可以写 --specs <目录>。其余参数和 shot.ts 一样，倍数固定是 2。

const { subjects, looks, base, out, specs, size } = readArgs();
if (!out) fail("用 --out 写图存到哪个目录");
if (!specs) fail("用环境变量 DESKTOP_SPECS 或 --specs 写设计稿的图在哪个目录");
if (!subjects.length) fail("后面写要对照的：组件名，或 layout:<屏名>");

mkdirSync(out, { recursive: true });

/** 设计稿导出的倍数 */
const BOARD_SCALE = 1.5;
const SCREEN_SCALE = 2;

const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

const page = await open(undefined, { scale: SCREEN_SCALE });
for (const subject of subjects)
  for (const look of looks) {
    const name = fileName(subject, look);
    const isScreen = subject.kind === "screen";
    const board = COMPONENTS.find((component) => component.name === subject.name)?.board;
    const file = isScreen ? `${specs}/screens/${subject.name}.png` : `${specs}/png/${board}.png`;
    const problems: string[] = [];
    try {
      if (!existsSync(file)) throw new Error(`没有这张设计稿的图：${file}`);
      const clip = await show(page, base, subject, look, size);
      const shot = await page.screenshot(clip ? { clip } : {});
      problems.push(...page.errors.splice(0));
      const design = readFileSync(file).toString("base64");
      const ours = shot.toString("base64");
      await page.goto("about:blank");
      const together = await page.evaluate(
        drawTogether,
        { png: design, scale: isScreen ? SCREEN_SCALE : BOARD_SCALE },
        { png: ours, scale: SCREEN_SCALE },
        isScreen,
      );
      const path = `${out}/${name}-对照.png`;
      writeFileSync(path, together, "base64");
      console.log(path);
      if (isScreen) {
        const {
          problem,
          png,
          share = 0,
          worst = [],
        } = await page.evaluate(drawDifference, design, ours);
        if (png) {
          writeFileSync(`${out}/${name}-差异.png`, png, "base64");
          console.log(`${out}/${name}-差异.png`);
          console.log(`  ${percent(share)} 的像素不一样，差得最多的几块（图里标了号，单位 px）：`);
          for (const [index, { x, y, width, height, share }] of worst.entries())
            console.log(`  ${index + 1}. (${x}, ${y}) ${width}×${height}，占 ${percent(share)}`);
        } else problems.push(`没有比差异，${problem}`);
      }
    } catch (error) {
      problems.push((error as Error).message);
    }
    if (!problems.length) continue;
    process.exitCode = 1;
    console.error([`${name}：`, ...problems].join("\n  "));
  }
await page.close();
