/** 一个对外的组件 */
export type RegistryComponent<Category extends string = string> = {
  title: string;
  /** 在设计稿的组件库里属于哪一页，至少一个；一个文件里的组件分在两页时都写上 */
  categories: readonly [Category, ...Category[]];
  /** 颜色照平台的官方文件写死，不跟主题走。只给第三方标志和支付方式标志用，别的组件写死颜色时检查会报出来 */
  officialColors?: boolean;
};

/**
 * 一个端的清单配置。写在 registry/<端>/registry.ts 里默认导出，用 satisfies RegistryConfig 检查。
 * 把这个端的分类名作为类型参数传进来，写错分类时类型检查会报出来。
 */
export type RegistryConfig<Category extends string = string> = {
  /** 使用方在 components.json 里登记的名字 */
  namespace: `@${string}`;
  /** 组件可以引用的包，由使用方的项目提供。要用新的包，先在这里登记 */
  peers: readonly string[];
  /**
   * 安装时由 shadcn 一起装好的包，键是包名，值是版本范围，例如 { "lucide-react": "^1.96.0" }。
   * 只有用到它的组件才会带上。带原生代码、要重新编译的包不放这里，放 peers
   */
  dependencies?: Readonly<Record<string, string>>;
  /** 对外的组件，键是 ui/ 里的文件名。没列出的是内部部件，别的组件 import 了它，安装时会一起带上 */
  components: Readonly<Record<string, RegistryComponent<Category>>>;
  theme: {
    /** 用 @ui/tokens 生成的哪一份主题 */
    platform: "native" | "web";
    /** 装到使用方项目的哪个位置 */
    target: string;
    /** 装好以后怎么引入 */
    docs: string;
  };
};
