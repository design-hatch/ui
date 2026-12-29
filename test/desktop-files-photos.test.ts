import assert from "node:assert/strict";
import { test } from "node:test";
import {
  filterPhotos,
  highlights,
  monthLabel,
  type Photo,
  photoMonths,
  photoYears,
  takenText,
} from "../apps/showcase-desktop/src/layouts/photos.ts";

const photo = (name: string, taken: string, featured = false): Photo => ({
  id: name,
  name,
  taken,
  src: "",
  featured,
});
const ALL = [
  photo("江边", "2026-11-08"),
  photo("街角 市集", "2026-12-21", true),
  photo("雨后", "2026-12-18"),
  photo("去年", "2025-12-30"),
  photo("同一天", "2026-12-21"),
];
const names = (photos: readonly Photo[]) => photos.map(({ name }) => name);

test("按月分开，新的在前，同一天的照原来的先后", () => {
  const months = photoMonths(ALL);
  assert.deepEqual(
    months.map(({ month }) => month),
    ["2026-12", "2026-11", "2025-12"],
  );
  assert.deepEqual(names(months[0]!.photos), ["街角 市集", "同一天", "雨后"]);
  assert.deepEqual(
    photoYears(months).map(({ year, count }) => [year, count]),
    [
      ["2026", 4],
      ["2025", 1],
    ],
  );
});

test("按月看只露挑出来的，一张都没挑就露前四张", () => {
  assert.deepEqual(names(highlights(ALL)), ["街角 市集"]);
  assert.equal(highlights(ALL.filter(({ featured }) => !featured)).length, 4);
});

test("搜名称和按月筛", () => {
  assert.deepEqual(names(filterPhotos(ALL, { query: "市集 街角", months: [] })), ["街角 市集"]);
  assert.deepEqual(names(filterPhotos(ALL, { query: "", months: ["2025-12"] })), ["去年"]);
  assert.equal(filterPhotos(ALL, { query: " ", months: [] }), ALL);
});

test("今年的不写年", () => {
  const now = "2026-12-23 14:30";
  assert.equal(monthLabel("2026-09", now), "9月");
  assert.equal(monthLabel("2025-12", now), "2025年12月");
  assert.equal(takenText("2026-12-21", now), "12-21");
  assert.equal(takenText("2025-12-30", now), "2025-12-30");
});
