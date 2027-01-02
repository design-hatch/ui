// Windows 的标题栏放不下时收哪些。宽度由界面量了传进来，这里只算，结果和现在收着什么无关，所以不会来回跳。
// 不依赖界面，测试直接加载这个文件

/** 标题最短留这么宽，再窄就不写了 */
const TITLE = 36;
/** 搜索框最窄这么宽，刚好放下图标、“搜索”和快捷键 */
const SEARCH = 120;
/** 左边、右边里面的间隔 */
const INNER = 8;

export type TitleBarParts = {
  /** 去掉两头留白，一共能放多宽 */
  width: number;
  /** 左、中、右之间的间隔 */
  gap: number;
  /** 一个图标按钮多宽，搜索框和菜单收起来就是它 */
  button: number;
  /** 左边除了菜单还有多宽 */
  leading: number;
  /** 整条菜单多宽，没有菜单时不传 */
  menu?: number;
  title: boolean;
  /** 中间放的是搜索框：旁边别的东西多宽；正在用，收着时要展开 */
  search?: { beside: number; busy: boolean };
  /** 中间放的是别的：一点不收时多宽。没有东西时不传 */
  center?: number;
  trailing: number;
  /** 关闭、最大化、最小化 */
  controls: number;
};

export type TitleBarFit = {
  /** 搜索框收成图标。正在用时还是 true，由它自己展开 */
  search: boolean;
  /** 整条菜单收成一个按钮 */
  menu: boolean;
  /** 标题没有地方写了 */
  untitled: boolean;
  /** 先不显示右边的按钮 */
  bare: boolean;
  /** 都收了还不够，从左边的开始裁 */
  cut: boolean;
};

export const ROOMY: TitleBarFit = {
  search: false,
  menu: false,
  untitled: false,
  bare: false,
  cut: false,
};

export function fitTitleBar({
  width,
  gap,
  button,
  leading,
  menu,
  title,
  search,
  center,
  trailing,
  controls,
}: TitleBarParts): TitleBarFit {
  const foldable = menu !== undefined || !!search;
  /** 标题还写着时最少占多宽：有能收的东西时留一点，没有时它自己截短到没有 */
  const titled = title ? (foldable ? TITLE : 0) : undefined;
  /** 放得下吗。middle 是中间的宽，name 是标题的宽，没有的是 undefined */
  const fits = (menuFolded: boolean, middle?: number, name?: number, bare = false) => {
    const tools = leading + (menu === undefined ? 0 : menuFolded ? button : menu);
    const left = tools + (name === undefined ? 0 : name + (tools > 0 ? INNER : 0));
    const right = controls + (trailing > 0 && !bare ? trailing + INNER : 0);
    return left + right + gap + (middle === undefined ? 0 : middle + gap) <= width;
  };
  const wide = search ? SEARCH + search.beside : center;
  // 收成图标以后和右边的按钮排在一起，间隔跟着它们
  const small = search ? button + search.beside - (gap - INNER) : center;
  /** 别的东西自己会收窄到没有 */
  const least = search ? small : center === undefined ? undefined : 0;

  if (!foldable) return { ...ROOMY, cut: !fits(false, least, titled) };
  if (fits(false, wide, titled)) return ROOMY;
  const menuStays = !!search && (menu === undefined || fits(false, small, titled));
  const fit: TitleBarFit = { ...ROOMY, search: !!search, menu: menu !== undefined && !menuStays };

  if (search?.busy) {
    // 搜索框要展开，标题让出位置，再不够先收菜单，再藏右边的按钮
    const open: TitleBarFit = { ...fit, untitled: true };
    if (fits(open.menu, wide)) return open;
    open.menu = menu !== undefined;
    if (fits(open.menu, wide)) return open;
    return { ...open, bare: trailing > 0, cut: !fits(open.menu, wide, undefined, true) };
  }
  if (fits(fit.menu, small, titled)) return fit;
  return { ...fit, untitled: title, cut: !fits(fit.menu, least) };
}
