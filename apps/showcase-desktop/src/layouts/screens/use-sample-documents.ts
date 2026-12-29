import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import { ME } from "../../samples/people";
import { copyName, describeFile, type DocumentItem } from "../documents";
import type { InboxProps } from "../inbox";
import { useKept } from "../use-kept";

type Update = (all: readonly DocumentItem[]) => readonly DocumentItem[];

/**
 * 假装的服务器：等一会儿，成了再改这里的文档。离线那屏传自己的 request，先存在本机。
 * 展示应用里每一屏一个窗口，后退回来是新的，所以用 useKept 留着；真的应用里它在更外面
 */
export function useSampleDocuments(samples: readonly DocumentItem[], request = fakeRequest) {
  const [documents, setDocuments] = useKept("documents", samples);
  const change = async (next: Update, wait?: number) => {
    const reason = await request(wait);
    if (!reason) setDocuments(next);
    return reason;
  };
  return {
    change,
    page: {
      documents,
      onRename: (id, name) =>
        change((all) => all.map((item) => (item.id === id ? { ...item, name } : item)), 300),
      onAdd: (copies) => change((all) => [...copies, ...all]),
      onRemove: (list) => {
        const gone = new Set(list.map(({ id }) => id));
        return change((all) => all.filter(({ id }) => !gone.has(id)));
      },
      onUpload: (files) =>
        change((all) => {
          const names = all.map(({ name }) => name);
          const added = files.map((file): DocumentItem => {
            const { name: wanted, kind } = describeFile(file.name, file.type);
            const name = names.includes(wanted) ? copyName(wanted, names) : wanted;
            names.push(name);
            return {
              id: crypto.randomUUID(),
              name,
              kind,
              status: "待审核",
              owner: ME.name,
              modified: NOW,
              size: file.size,
            };
          });
          return [...added, ...all];
        }),
    } satisfies Partial<InboxProps>,
  };
}
