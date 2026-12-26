import { CONTENTS } from "../../samples/content";
import { ContentList } from "../content-list";
import type { Screens } from "../names";
import { inFrame } from "./in-frame";

export const FRAMES = {
  框架_侧边导航: () => inFrame(<ContentList contents={CONTENTS} />),
} satisfies Screens;
