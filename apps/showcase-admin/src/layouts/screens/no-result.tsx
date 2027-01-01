import noResult from "../../assets/illustrations/no-result.png";
import { WITHOUT_FINANCE_TODO } from "../../samples/content-sets";
import { ContentList } from "../content-list";
import { NO_FILTER } from "../content-filter";
import { inFrame } from "./in-frame";
import { COMMON } from "./lists";

/** 有数据但筛不出来：条件和表头都留着 */
export const noResultScreen = () =>
  inFrame(
    <ContentList
      {...COMMON}
      contents={WITHOUT_FINANCE_TODO}
      noResultImage={<img src={noResult} alt="" className="size-26" />}
      initial={{
        filter: {
          ...NO_FILTER,
          rules: [
            { id: "1", field: "status", operator: "in", value: ["待处理"] },
            { id: "2", field: "department", operator: "in", value: ["财务部"] },
          ],
        },
      }}
    />,
  );
