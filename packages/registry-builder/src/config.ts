/** 一个端的清单配置。写在 registry/<端>/registry.ts 里默认导出，用 satisfies RegistryConfig 检查 */
export type RegistryConfig = {
  /** 使用方在 components.json 里登记的名字 */
  namespace: `@${string}`;
  /** 组件可以引用的包，由使用方的项目提供。要用新的包，先在这里登记 */
  peers: readonly string[];
  /** 对外的组件和它的标题，键是 ui/ 里的文件名。没列出的文件是它们共用的部件，会被自动带上 */
  titles: Readonly<Record<string, string>>;
  theme: {
    /** 用 @ui/tokens 生成的哪一份主题 */
    platform: "native" | "web";
    /** 装到使用方项目的哪个位置 */
    target: string;
    /** 装好以后怎么引入 */
    docs: string;
  };
};
