import cityNight from "../assets/photos/city-night.jpg";
import coffeePastry from "../assets/photos/coffee-pastry.jpg";
import deskNotebook from "../assets/photos/desk-notebook.jpg";
import fallenLeaves from "../assets/photos/fallen-leaves.jpg";
import friendsBack from "../assets/photos/friends-back.jpg";
import oldBookstore from "../assets/photos/old-bookstore.jpg";
import rainyStreet from "../assets/photos/rainy-street.jpg";
import riverside from "../assets/photos/riverside.jpg";
import vegetableMarket from "../assets/photos/vegetable-market.jpg";
import weekendMarket from "../assets/photos/weekend-market.jpg";
import whiteboardNotes from "../assets/photos/whiteboard-notes.jpg";
import windowFlowers from "../assets/photos/window-flowers.jpg";
import type { Photo } from "../layouts/photos";

type Series = [name: string, date: string, src: string];

/** 每个月一共几张，露在外面的是哪几张。照设计稿“内容_媒体库” */
const MONTHS: readonly [count: number, series: readonly Series[]][] = [
  [
    48,
    [
      ["街角市集", "12-21", weekendMarket],
      ["窗台的花", "12-20", windowFlowers],
      ["雨后", "12-18", rainyStreet],
      ["合影", "12-12", friendsBack],
    ],
  ],
  [
    74,
    [
      ["落叶", "11-28", fallenLeaves],
      ["早市", "11-19", vegetableMarket],
      ["江边", "11-08", riverside],
      ["旧书店", "11-02", oldBookstore],
    ],
  ],
  [
    52,
    [
      ["夜里的街", "10-26", cityNight],
      ["咖啡和面包", "10-19", coffeePastry],
      ["书桌", "10-12", deskNotebook],
      ["白板", "10-09", whiteboardNotes],
    ],
  ],
];

/** 174 张，新的在前。同一天照了一串，用的是同一张图 */
export const PHOTOS: readonly Photo[] = MONTHS.flatMap(([count, series]) =>
  series.flatMap(([name, date, src], index) =>
    // 一个月的张数分给几串，除不尽时前面的多一张
    Array.from({ length: Math.ceil((count - index) / series.length) }, (_, nth) => ({
      id: `${date}-${nth + 1}`,
      name: nth ? `${name} ${nth + 1}` : name,
      taken: `2026-${date}`,
      src,
      featured: nth === 0,
    })),
  ),
);
