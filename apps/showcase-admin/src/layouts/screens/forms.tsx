import { CONTENTS } from "../../samples/content";
import { ContentList } from "../content-list";
import type { Screens } from "../names";
import { inFrame } from "./in-frame";

export const FORMS = {
  表单_抽屉: () => inFrame(<ContentList contents={CONTENTS} editing={CONTENTS[0]?.id} />),
  表单_弹窗: () => inFrame(<ContentList contents={CONTENTS} creating />),
} satisfies Screens;
