import { attempt } from "./attempt.ts";
import { type DocumentContent, isBlank } from "./document-text.ts";
import { createStore } from "./store.ts";

// 打开过的文档存到哪里了：停下来一会儿就自动保存，没保存上的留着、写明原因。
// 不依赖界面，测试直接加载这个文件

/** unnamed 是新建了还没起名的，没有地方可存 */
export type SaveState = "saved" | "saving" | "failed" | "unnamed";

export type StoredDocument = {
  id: string;
  name: string;
  kind: "text" | "sheet" | "image";
  /** 表格和图片没有正文，只能看 */
  content?: DocumentContent;
  state: SaveState;
  /** 没保存上的原因 */
  reason?: string;
  /** 最后一次保存好是几点，例如 14:26 */
  savedAt: string;
};

/** 保存到磁盘或服务器。没成功返回原因 */
export type SaveDocument = (document: StoredDocument) => Promise<string | undefined>;

/** 停止输入多久以后保存，单位毫秒 */
const PAUSE = 1000;
const NAMELESS = "无标题";

/** 一份文档存到第几版了 */
type Job = {
  version: number;
  saved: number;
  /** 存好的那一份，选“不保存”时回到它 */
  content: DocumentContent | undefined;
  timer?: ReturnType<typeof setTimeout>;
  running?: Promise<string | undefined>;
};

export function createDocuments(
  files: readonly StoredDocument[],
  { save, now, pause = PAUSE }: { save: SaveDocument; now: () => string; pause?: number },
) {
  const store = createStore(files);
  const jobs = new Map<string, Job>();
  const find = (id: string) => store.get().find((document) => document.id === id);
  const patch = (id: string, change: Partial<StoredDocument>) =>
    store.set(store.get().map((one) => (one.id === id ? { ...one, ...change } : one)));
  const jobOf = (id: string): Job => {
    let job = jobs.get(id);
    if (!job) {
      const document = find(id);
      // 打开时就没保存上的，差着一版
      job = { version: document?.state === "failed" ? 1 : 0, saved: 0, content: document?.content };
      jobs.set(id, job);
    }
    return job;
  };

  /** 现在就存。正在存的先等它，存的时候又改了的接着再存一次。返回没成功的原因 */
  async function flush(id: string): Promise<string | undefined> {
    const job = jobOf(id);
    clearTimeout(job.timer);
    if (job.running) await job.running;
    const document = find(id);
    if (!document || document.state === "unnamed" || job.version === job.saved) return undefined;
    // 前面还有人在等，接上它的那一次
    if (job.running) return job.running;
    const { version } = job;
    job.running = attempt(() => save(document)).finally(() => (job.running = undefined));
    const reason = await job.running;
    if (reason) {
      patch(id, { state: "failed", reason });
      return reason;
    }
    job.saved = version;
    job.content = document.content;
    if (job.version === job.saved) {
      patch(id, { state: "saved", reason: undefined, savedAt: now() });
      return undefined;
    }
    patch(id, { savedAt: now() });
    return flush(id);
  }

  const isSaving = (id: string) => find(id)?.state === "saving";

  return {
    get: store.get,
    subscribe: store.subscribe,
    find,
    flush,
    isSaving,
    /** 要关了：这几份里还没存的现在就存，等到都有结果 */
    async settle(ids: readonly string[]) {
      await Promise.all(ids.filter(isSaving).map((id) => flush(id)));
    },
    /** 这几份里，关掉就会丢东西的：没保存上的，和写过字还没起名的 */
    unsaved: (ids: readonly string[]): StoredDocument[] =>
      store
        .get()
        .filter(
          ({ id, state, content }) =>
            ids.includes(id) &&
            (state === "failed" || (state === "unnamed" && !!content && !isBlank(content))),
        ),
    /** 改了正文。没保存上的先不改口，等真的存好了再说 */
    edit(id: string, content: DocumentContent) {
      const job = jobOf(id);
      job.version++;
      const state = find(id)?.state;
      patch(id, { content, ...(state === "saved" && { state: "saving" }) });
      if (state === "unnamed") return;
      clearTimeout(job.timer);
      job.timer = setTimeout(() => void flush(id), pause);
    },
    /** 点了重试：先写成正在保存 */
    retry(id: string) {
      jobOf(id);
      if (find(id)?.state === "failed") patch(id, { state: "saving" });
      return flush(id);
    },
    /** 新建一份空的，返回它的 id */
    add(content: DocumentContent): string {
      const id = `new-${Date.now().toString(36)}-${store.get().length}`;
      const names = store.get().map(({ name }) => name);
      let name = NAMELESS;
      for (let count = 2; names.includes(name); count++) name = `${NAMELESS} ${count}`;
      store.set([
        ...store.get(),
        { id, name, kind: "text", content, state: "unnamed", savedAt: "" },
      ]);
      return id;
    },
    /** 起名并保存。没保存上时名字也不留，下次再问 */
    async name(id: string, name: string): Promise<string | undefined> {
      const before = find(id);
      if (!before) return undefined;
      jobOf(id).version++;
      patch(id, { name, state: "saving" });
      const reason = await flush(id);
      if (reason) patch(id, { name: before.name, state: "unnamed", reason: undefined });
      return reason;
    },
    /** 另存一份，返回新的 id，或者没成功的原因 */
    async copy(id: string, name: string): Promise<{ id: string } | { reason: string }> {
      const from = find(id);
      if (!from) return { reason: "文档已经不在了" };
      const copy: StoredDocument = {
        ...from,
        id: `${id}-copy-${Date.now().toString(36)}`,
        name,
        state: "saved",
        reason: undefined,
        savedAt: now(),
      };
      const reason = await attempt(() => save(copy));
      if (reason) return { reason };
      store.set([...store.get(), copy]);
      return { id: copy.id };
    },
    /** 不要没保存的改动。没起过名的整份不要了 */
    discard(id: string) {
      const job = jobOf(id);
      clearTimeout(job.timer);
      if (find(id)?.state === "unnamed") {
        jobs.delete(id);
        return store.set(store.get().filter((one) => one.id !== id));
      }
      job.version++;
      patch(id, { content: job.content, state: "saved", reason: undefined });
      // 正在存的那一次拦不住，等它存完再把原来的存回去
      if (job.running) void flush(id);
      else job.saved = job.version;
    },
    /** 要离开了，还没到时间的马上存 */
    flushAll() {
      for (const [id, { version, saved }] of jobs)
        if (version !== saved && isSaving(id)) void flush(id);
    },
  };
}

export type Documents = ReturnType<typeof createDocuments>;
