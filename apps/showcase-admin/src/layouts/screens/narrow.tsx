import { type ReactNode, useState, useSyncExternalStore } from "react";
import { CONTENTS } from "../../samples/content";
import { DETAIL, DETAIL_MEMBERS, PEOPLE } from "../../samples/content-detail";
import { PHONE_CONTENTS, PHONE_FILTER } from "../../samples/content-phone";
import { ME, NEWEST, NOW, viewsOf } from "../../samples/content-sets";
import { ContentDetailTabs } from "../content-detail-tabs";
import { ContentList } from "../content-list";
import type { Sort } from "../content-filter";
import type { Screens } from "../names";
import type { ContentDetail } from "../use-content-detail";
import { crumbs, New } from "./forms";
import { inFrame } from "./in-frame";
import { COMMON } from "./lists";
import { useGo } from "./use-go";

// 这几屏不是另做的页面，是别的屏在窄窗口里的样子

const PHONE = { width: 390, height: 844, narrower: "(width < 48rem)" };
const TABLET = { width: 1024, height: 844, narrower: "(width < 80rem)" };

/**
 * 窗口比画板宽时，在正中放一个画板那么大的框，里面打开的是同一个地址，
 * 所以断点、固定定位都和真的手机、平板上一样。窗口本来就窄，或者已经在框里时，直接是页面
 */
function Framed({ on, children }: { on: typeof PHONE; children: ReactNode }) {
  const narrow = useSyncExternalStore(
    (listener) => {
      const line = matchMedia(on.narrower);
      line.addEventListener("change", listener);
      return () => line.removeEventListener("change", listener);
    },
    () => matchMedia(on.narrower).matches,
    () => true,
  );
  if (narrow || window.self !== window.top) return children;
  return (
    <div className="flex min-h-dvh items-center justify-center overflow-auto bg-ui-bg-sunken p-6">
      <iframe
        title="窄屏里的样子"
        src={window.location.href}
        style={{ width: on.width, height: on.height }}
        className="shrink-0 rounded-ui-lg bg-ui-bg-page shadow-ui-lg"
      />
    </div>
  );
}

const phoneList = {
  ...COMMON,
  contents: PHONE_CONTENTS,
  sort: NEWEST,
  initial: { filter: PHONE_FILTER },
};
/** 画板里的费用不写负责人，也没有附件 */
const PHONE_DETAIL: ContentDetail = {
  ...DETAIL,
  expenses: DETAIL.expenses.map(({ owner: _owner, ...expense }) => expense),
  attachments: [],
};

function Detail() {
  const go = useGo();
  const [name, setName] = useState(DETAIL.content.name);
  return inFrame(
    <ContentDetailTabs
      detail={PHONE_DETAIL}
      now={NOW}
      me={ME}
      members={DETAIL_MEMBERS}
      people={PEOPLE}
      tabs={["basic", "members", "records"]}
      brief
      onRename={setName}
      onBack={() => go("窄屏适配_列表")}
    />,
    { crumbs: crumbs(name, "窄屏适配_列表"), title: "全部内容" },
  );
}

/** 编号从大到小，新的在前 */
const BY_ID: Sort = { key: "id", direction: "desc" };

export const NARROW = {
  窄屏适配_列表: () => <Framed on={PHONE}>{inFrame(<ContentList {...phoneList} />)}</Framed>,
  窄屏适配_菜单: () => (
    <Framed on={PHONE}>{inFrame(<ContentList {...phoneList} />, { defaultMenuOpen: true })}</Framed>
  ),
  窄屏适配_筛选: () => (
    <Framed on={PHONE}>{inFrame(<ContentList {...phoneList} opened="more" />)}</Framed>
  ),
  窄屏适配_平板: () => (
    <Framed on={TABLET}>{inFrame(<ContentList {...COMMON} contents={CONTENTS} />)}</Framed>
  ),
  窄屏适配_宽表: () => (
    <Framed on={TABLET}>
      {inFrame(
        <ContentList
          {...COMMON}
          contents={CONTENTS}
          wide
          views={viewsOf(BY_ID)}
          initial={{ view: "all" }}
        />,
      )}
    </Framed>
  ),
  窄屏适配_详情: () => (
    <Framed on={PHONE}>
      <Detail />
    </Framed>
  ),
  窄屏适配_表单: () => (
    <Framed on={PHONE}>
      {inFrame(<New list="窄屏适配_列表" />, { crumbs: crumbs("新建内容", "窄屏适配_列表") })}
    </Framed>
  ),
} satisfies Screens;
