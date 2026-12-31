/** 一个对外的组件 */
export type RegistryComponent = {
  title: string;
  /** 颜色照平台的官方文件写死，不跟主题走。只给第三方标志和支付方式标志用，别的组件写死颜色时检查会报出来 */
  officialColors?: boolean;
};

/** 一类组件，对应设计稿组件库里的一页 */
export type RegistryGroup = {
  /** 页面名，也是安装清单和展示应用里的分类名 */
  title: string;
  /** 这一类里对外的组件，键是文件名，顺序就是展示应用里的顺序 */
  components: Readonly<Record<string, RegistryComponent>>;
};

/**
 * 一套组件里对外的组件。打成包的组件库写在 packages/<端>-<风格>/catalog.ts 里默认导出，
 * 用 as const satisfies Catalog 检查
 */
export type Catalog = {
  /**
   * 对外的组件，键是源码里的目录名，登记的要和目录里的文件一致。
   * common/ 里的登记在 shared，parts/ 里的不登记
   */
  groups: Readonly<Record<string, RegistryGroup>>;
  /**
   * common/ 里对外的零件，写文件名。只有打成包的组件库写：和组件一样算对外接口，改名、删掉都不兼容，
   * 所以要一个一个登记。只给组件内部用的放 parts/
   */
  shared?: readonly string[];
};

/** 一个端的清单配置。写在 registry/<端>/registry.ts 里默认导出，用 as const satisfies RegistryConfig 检查 */
export type RegistryConfig = Catalog & {
  /** 使用方在 components.json 里登记的名字 */
  namespace: `@${string}`;
  /** 组件可以引用的包，由使用方的项目提供。要用新的包，先在这里登记 */
  peers: readonly string[];
  /**
   * 安装时由 shadcn 一起装好的包，键是包名，值是版本范围，例如 { "lucide-react": "^1.96.0" }。
   * 只有用到它的组件才会带上。带原生代码、要重新编译的包不放这里，放 peers
   */
  dependencies?: Readonly<Record<string, string>>;
  theme: {
    /** 用 @ui/tokens 生成的哪一份主题 */
    platform: "web";
    /** 装到使用方项目的哪个位置 */
    target: string;
    /** 装好以后怎么引入 */
    docs: string;
  };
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
