import { CONTENTS } from "../../samples/content";
import { ContentList } from "../content-list";
import type { Screens } from "../names";
import { inFrame } from "./in-frame";

export const LISTS = {
  列表_表格: () =>
    inFrame(<ContentList contents={CONTENTS} sort={{ key: "updated", direction: "desc" }} />),
  列表_批量选择: () =>
    inFrame(
      <ContentList contents={CONTENTS} selected={CONTENTS.slice(0, 3).map(({ id }) => id)} />,
    ),
} satisfies Screens;
