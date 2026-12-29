import { fakeRequest } from "../../samples/fake-request";
import { type FileItem, withInside } from "../files";
import type { FileChanges } from "../use-files";
import { useKept } from "../use-kept";

/** 假装的服务器：等一会儿，成了再改这里的 */
export function useFakeFiles(first: readonly FileItem[]) {
  const [items, setItems] = useKept("files", first);
  const change = async (next: (all: readonly FileItem[]) => readonly FileItem[], wait = 300) => {
    const reason = await fakeRequest(wait);
    if (!reason) setItems(next);
    return reason;
  };
  const changes: FileChanges = {
    onUpdate: (ids, edit) =>
      change((all) => all.map((item) => (ids.includes(item.id) ? { ...item, ...edit } : item))),
    onAdd: (added) => change((all) => [...all, ...added]),
    onRemove: (ids) =>
      change((all) => {
        const gone = withInside(all, ids);
        return all.filter(({ id }) => !gone.has(id));
      }, 800),
    onMove: (ids, parent) =>
      change((all) => all.map((item) => (ids.includes(item.id) ? { ...item, parent } : item))),
  };
  return { items, setItems, changes };
}
