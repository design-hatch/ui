import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import { PHOTOS } from "../../samples/photos";
import { MediaLibrary } from "../media-library";
import type { Photo } from "../photos";
import { useKept } from "../use-kept";
import { InWindow, notYet } from "./in-window";
import { useGo } from "./use-go";

/** 设计稿里选中的那一张 */
const SELECTED = PHOTOS.filter(({ name }) => name === "窗台的花").map(({ id }) => id);

/** 媒体库和它的窗口，用示例数据 */
export function MediaLibraryWindow() {
  const go = useGo();
  const [query, setQuery] = useKept("query", "");
  const [photos, setPhotos] = useKept("photos", PHOTOS);
  /** 假装去服务器改，成了再改这里的 */
  const change = async (next: (all: readonly Photo[]) => readonly Photo[], wait?: number) => {
    const reason = await fakeRequest(wait);
    if (!reason) setPhotos(next);
    return reason;
  };
  const takeAway = (list: readonly Photo[]) => {
    const gone = new Set(list.map(({ id }) => id));
    return change((all) => all.filter(({ id }) => !gone.has(id)));
  };
  return (
    <InWindow current="starred" search={{ value: query, onValueChange: setQuery }}>
      <MediaLibrary
        photos={photos}
        selected={SELECTED}
        query={query.trim()}
        onClearQuery={() => setQuery("")}
        onSearchAll={() => go("主窗口_双栏", { query })}
        now={NOW}
        onRename={(id, name) =>
          change((all) => all.map((photo) => (photo.id === id ? { ...photo, name } : photo)), 300)
        }
        onUnstar={takeAway}
        onRemove={takeAway}
        onImport={(files) =>
          change((all) => [
            ...files.map((file) => ({
              id: crypto.randomUUID(),
              name: file.name.replace(/\.[^.]+$/, ""),
              taken: NOW.slice(0, 10),
              src: URL.createObjectURL(file),
              featured: true,
            })),
            ...all,
          ])
        }
        onMore={notYet}
      />
    </InWindow>
  );
}
