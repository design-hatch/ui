import { ORGS } from "../../samples/account";

let current = ORGS[0]?.id ?? "";

/** 现在在哪个组织，值是 id。换一屏整页都会重新打开，记在外面才留得住，刷新以后回到第一个 */
export const currentOrg = () => current;
export const rememberOrg = (id: string) => {
  current = id;
};
