import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { constants } from "node:os";
import { basename } from "node:path";
import type { Readable, Writable } from "node:stream";
import { setTimeout as sleep } from "node:timers/promises";

// 开无界面 Chrome：全机排队、收发调试消息、脚本不管怎么结束都关掉。给 browser.ts 和 mine.ts 用，
// 自己写操作脚本用 browser.ts 的 open()，不直接用这里。

const CHROME =
  process.env["CHROME_PATH"] ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** 几个会话共用。开浏览器前先在里面占一个编号的目录，它的临时数据也放在那里 */
export const ROOT = "/private/tmp/ui-desktop-chrome";
/** 整台电脑同时最多开几个，再多会截出空白图、误报超时 */
export const LIMIT = 3;
/** 排队时多久提醒一次，多久就不等了，单位毫秒 */
const REMIND = 20_000;
const GIVE_UP = 20 * 60_000;
/** 一条调试命令最多等多久 */
const PATIENCE = 30_000;

const FLAGS = [
  "--headless=new",
  // 走管道，不占端口。管道一断 Chrome 就自己退出，所以脚本被 kill -9 也不会留下浏览器
  "--remote-debugging-pipe",
  "--no-first-run",
  "--no-default-browser-check",
  // 不碰系统的钥匙串
  "--use-mock-keychain",
  "--password-store=basic",
  // 不联网下载组件，临时目录才不会变大
  "--disable-background-networking",
  "--disable-component-update",
  "--disable-extensions",
  "--disable-sync",
  // 按了没人接的 Esc 以后页面会被当成在后台，定时器和 requestAnimationFrame 会变慢
  "--disable-background-timer-throttling",
  "--disable-backgrounding-occluded-windows",
  "--disable-renderer-backgrounding",
  // 显卡画的每次差几个像素，颜色还跟着显示器走。固定下来，前后两次截图才能逐像素比
  "--disable-gpu",
  "--disable-partial-raster",
  "--disable-checker-imaging",
  "--num-raster-threads=1",
  "--force-color-profile=srgb",
];

type Owner = {
  pid: number;
  /** 进程启动的时间。进程号会重复使用，时间也对得上才是同一个 */
  started: string;
  command: string;
  cwd: string;
};

/** 排队的一个号 */
export type Ticket = {
  /** 先来的号小 */
  number: number;
  dir: string;
  /** 刚占下、还没来得及写是谁的时候没有 */
  owner?: Owner;
  /** 占着它的进程没了，可以收回 */
  gone: boolean;
  /** 占了多久，单位毫秒 */
  age: number;
};

/** 时间固定写成一种格式，不跟着各个会话的语言和时区变 */
const ps = (...args: string[]) =>
  spawnSync("/bin/ps", args, {
    encoding: "utf8",
    env: { LC_ALL: "C", TZ: "UTC" },
    maxBuffer: 64 * 1024 * 1024,
  }).stdout.split("\n");

/** 这些进程各是什么时候启动的 */
function startTimes(pids: readonly number[]): Map<number, string> {
  const times = new Map<number, string>();
  for (const line of pids.length ? ps("-o", "pid=,lstart=", "-p", pids.join()) : []) {
    const [, pid, started] = /^\s*(\d+)\s+(.+?)\s*$/.exec(line) ?? [];
    if (pid && started) times.set(Number(pid), started);
  }
  return times;
}

function isRunning(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== "ESRCH";
  }
}

function readOwner(dir: string): Owner | undefined {
  try {
    return JSON.parse(readFileSync(`${dir}/owner.json`, "utf8"));
  } catch {
    return undefined;
  }
}

const numbers = () => {
  mkdirSync(ROOT, { recursive: true });
  return readdirSync(ROOT)
    .filter((name) => /^\d+$/.test(name))
    .map(Number)
    .sort((a, b) => a - b);
};

/** 现在占着的号，按先来后到排 */
export function tickets(): Ticket[] {
  const found = numbers().flatMap((number) => {
    const dir = `${ROOT}/${number}`;
    const made = statSync(dir, { throwIfNoEntry: false })?.birthtimeMs;
    // 没有就是刚好被还掉了
    return made ? [{ number, dir, owner: readOwner(dir), age: Date.now() - made }] : [];
  });
  const times = startTimes(found.flatMap(({ owner }) => owner?.pid ?? []));
  return found.map((ticket) => {
    const { owner, age } = ticket;
    // 占下来马上就会写是谁，过了 10 秒还没有，就是中途没了
    if (!owner) return { ...ticket, gone: age > 10_000 };
    const started = times.get(owner.pid);
    const reused = started !== undefined && started !== owner.started;
    return { ...ticket, gone: reused || !isRunning(owner.pid) };
  });
}

/** 这套脚本开的 Chrome。只算主进程，只认数据目录在 ROOT 下的 */
export function chromes(): { pid: number; parent: number; running: string; dir: string }[] {
  return ps("-axo", "pid=,ppid=,etime=,command=").flatMap((line) => {
    const [, pid, parent, running, command = ""] =
      /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/.exec(line) ?? [];
    const number = command.split(`--user-data-dir=${ROOT}/`)[1]?.split("/")[0];
    if (!number || !running || command.includes(" --type=")) return [];
    return [{ pid: Number(pid), parent: Number(parent), running, dir: `${ROOT}/${number}` }];
  });
}

function discard(dir: string) {
  try {
    // Chrome 刚被关掉时可能还在写，多试几次
    rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
  } catch {
    // 删不掉就留着，下一个来排队的会收回
  }
}

/** 收回一个号，连同没关掉的浏览器。只对 gone 的用 */
export function reclaim({ dir }: Ticket) {
  for (const chrome of chromes()) if (chrome.dir === dir) process.kill(chrome.pid, "SIGKILL");
  discard(dir);
}

/** 这个脚本占着的号，和用它开的浏览器 */
const mine = new Map<string, ChildProcess | undefined>();

function giveBack(dir: string) {
  mine.get(dir)?.kill("SIGKILL");
  mine.delete(dir);
  discard(dir);
}
const giveBackAll = () => [...mine.keys()].forEach(giveBack);

/** 正常结束、报错、process.exit() 都会走 exit。信号默认直接结束进程，不走 exit，要自己接住 */
function cleanUpOnExit() {
  if (process.listeners("exit").includes(giveBackAll)) return;
  process.on("exit", giveBackAll);
  for (const signal of ["SIGHUP", "SIGINT", "SIGQUIT", "SIGALRM", "SIGTERM"] as const)
    process.on(signal, () => process.exit(128 + constants.signals[signal]));
}

/** 写给人看的一行：谁占着，占了多久 */
export function describeTicket({ owner, age, dir }: Ticket) {
  const seconds = Math.round(age / 1000);
  const time = seconds < 120 ? `${seconds} 秒` : `${Math.floor(seconds / 60)} 分钟`;
  return owner
    ? `进程 ${owner.pid}（${owner.command}）占了 ${time}，在 ${owner.cwd}`
    : `${dir} 占了 ${time}，还没写是谁`;
}

/** 占一个比谁都大的号。号跟着时间走，用过的不会再出现，别人收回旧的号时不会删错 */
function takeNumber(): number {
  for (;;) {
    const number = Math.max(Date.now(), ...numbers().map((other) => other + 1));
    try {
      mkdirSync(`${ROOT}/${number}`);
    } catch (error) {
      // 同一刻被别的脚本抢先了
      if ((error as NodeJS.ErrnoException).code === "EEXIST") continue;
      throw error;
    }
    if (numbers().every((other) => other <= number)) return number;
    // 比我大的已经在了：它数前面有几个时可能还没看到我，两边会一起开，超出限制。重新占一个更大的
    discard(`${ROOT}/${number}`);
  }
}

/** 排队，等到前面的不到 LIMIT 个。返回自己的目录 */
async function takeTurn(): Promise<string> {
  cleanUpOnExit();
  const [script = "", ...args] = process.argv.slice(1);
  const owner: Owner = {
    pid: process.pid,
    started: startTimes([process.pid]).get(process.pid) ?? "",
    command: [basename(script), ...args].join(" ").slice(0, 80),
    cwd: process.cwd(),
  };
  const number = takeNumber();
  const dir = `${ROOT}/${number}`;
  mine.set(dir, undefined);
  writeFileSync(`${dir}/owner.json`, JSON.stringify(owner));

  const start = Date.now();
  let reminded = start;
  for (;;) {
    const ahead = tickets().filter((ticket) => ticket.number < number);
    for (const ticket of ahead) if (ticket.gone) reclaim(ticket);
    const waiting = ahead.filter((ticket) => !ticket.gone);
    if (waiting.length < LIMIT) return dir;
    const list = waiting.map((ticket) => `\n  ${describeTicket(ticket)}`).join("");
    const waited = Math.round((Date.now() - start) / 1000);
    if (waited * 1000 > GIVE_UP) throw new Error(`排队开浏览器等了 ${waited} 秒，不等了：${list}`);
    if (Date.now() - reminded > REMIND) {
      reminded = Date.now();
      console.error(
        `排队开浏览器，已经等了 ${waited} 秒。整台电脑同时最多开 ${LIMIT} 个，前面有：${list}`,
      );
    }
    await sleep(500);
  }
}

type Reply = { result?: unknown; error?: string };
export type CdpEvent = { method: string; params: any; sessionId?: string };

export type Chrome = {
  /** 发一条调试命令，名字和参数查 https://chromedevtools.github.io/devtools-protocol/ */
  send: (method: string, params?: object, sessionId?: string) => Promise<any>;
  onEvent: (listener: (event: CdpEvent) => void) => void;
  close: () => Promise<void>;
};

/** 排到以后开一个 Chrome。flags 是另加的启动参数 */
export async function launch(...flags: string[]): Promise<Chrome> {
  const dir = await takeTurn();
  const args = [...FLAGS, ...flags, `--user-data-dir=${dir}/profile`, "about:blank"];
  const chrome = spawn(CHROME, args, { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  mine.set(dir, chrome);
  const [, , , output, input] = chrome.stdio as [null, null, null, Writable, Readable];
  // 开着浏览器不该拦着脚本结束，忘了 close() 也能退出。等回应的时候有计时器撑着，不会提前退出
  for (const part of [chrome, output, input] as { unref?: () => void }[]) part.unref?.();

  const waiting = new Map<number, (reply: Reply) => void>();
  const listeners: ((event: CdpEvent) => void)[] = [];
  let lost = "";
  const fail = (reason: string) => {
    lost ||= reason;
    for (const settle of [...waiting.values()]) settle({ error: lost });
  };
  chrome.on("error", (error) => fail(`Chrome 打不开，${error.message}`));
  chrome.on("exit", (code, signal) => fail(`Chrome 自己退出了，${signal ?? code}`));
  // 关掉时管道先断，这时写进去会报错，原因上面两句会说
  output.on("error", () => {});

  // 消息之间用 \0 隔开，截图这样的大消息分很多段到
  let parts: string[] = [];
  input.setEncoding("utf8").on("data", (chunk: string) => {
    const pieces = chunk.split("\0");
    for (const [index, piece] of pieces.entries()) {
      parts.push(piece);
      if (index === pieces.length - 1) break;
      const { id, result, error, ...event } = JSON.parse(parts.join(""));
      parts = [];
      if (id) waiting.get(id)?.({ result, error: error?.message });
      else for (const listener of listeners) listener(event);
    }
  });

  let last = 0;
  return {
    async send(method, params = {}, sessionId) {
      const id = ++last;
      const { result, error } = await new Promise<Reply>((resolve) => {
        const settle = (reply: Reply) => {
          clearTimeout(timer);
          waiting.delete(id);
          resolve(reply);
        };
        const timer = setTimeout(
          () => settle({ error: `等了 ${PATIENCE / 1000} 秒没有回应` }),
          PATIENCE,
        );
        waiting.set(id, settle);
        if (lost) settle({ error: lost });
        else output.write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
      });
      if (error) throw new Error(`${method}：${error}`);
      return result;
    },
    onEvent: (listener) => void listeners.push(listener),
    async close() {
      lost ||= "已经 close() 了";
      if (chrome.exitCode === null && chrome.signalCode === null) {
        const exited = new Promise((resolve) => chrome.once("exit", resolve));
        chrome.ref();
        chrome.kill("SIGKILL");
        await exited;
      }
      giveBack(dir);
    },
  };
}
