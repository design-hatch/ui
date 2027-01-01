/** 一个对外的组件 */
export type RegistryComponent = {
  title: string;
  /** 颜色照平台的官方文件写死，不跟主题走。只给第三方标志和支付方式标志用，别的组件写死颜色时检查会报出来 */
  officialColors?: boolean;
};

/** 一类组件，对应设计稿组件库里的一页 */
export type RegistryGroup = {
  /** 页面名，也是展示应用里的分类名 */
  title: string;
  /** 这一类里对外的组件，键是文件名，顺序就是展示应用里的顺序 */
  components: Readonly<Record<string, RegistryComponent>>;
};

/**
 * 一个端对外的组件。写在 packages/<端>/catalog.ts 里默认导出，
 * 用 as const satisfies Catalog 检查
 */
export type Catalog = {
  /**
   * 对外的组件，键是源码里的目录名，登记的要和目录里的文件一致。
   * common/ 里的登记在 shared，parts/ 里的不登记
   */
  groups: Readonly<Record<string, RegistryGroup>>;
  /**
   * common/ 里对外的零件，写文件名。和组件一样算对外接口，改名、删掉都不兼容，
   * 所以要一个一个登记。只给组件内部用的放 parts/
   */
  shared?: readonly string[];
};

/** 所有对外的组件，键是组件名，category 是所在分类的页面名 */
export const allComponents = (
  catalog: Catalog,
): Record<string, RegistryComponent & { category: string }> =>
  Object.fromEntries(
    Object.values(catalog.groups).flatMap(({ title: category, components }) =>
      Object.entries(components).map(([name, component]) => [name, { ...component, category }]),
    ),
  );
