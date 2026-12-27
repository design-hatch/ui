export type Photo = {
  id: string;
  name: string;
  /** 哪天照的，2026-12-21 这样的写法 */
  taken: string;
  src: string;
  /** 每一串里的第一张。按月看时只露这些 */
  featured: boolean;
};
