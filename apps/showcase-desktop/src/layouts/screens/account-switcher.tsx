import { type ReactElement, type ReactNode, useSyncExternalStore } from "react";
import { ACCOUNTS, documentsOf } from "../../samples/chat-accounts";
import { type Account, AccountMenu } from "../account-menu";
import type { DocumentItem } from "../documents";
import { createStore } from "../store";
import { type Kept, KeptContext, useKept } from "../use-kept";
import { needsShell } from "./in-window";
import { useGo } from "./use-go";

/** 现在用的是哪个账号，每个窗口是同一份 */
const store = createStore(ACCOUNTS[0].id);

/** 现在用的账号，给外框的 account */
export function useAccount(): Account {
  const id = useSyncExternalStore(store.subscribe, store.get, store.get);
  return ACCOUNTS.find((account) => account.id === id) ?? ACCOUNTS[0];
}

/**
 * 接上示例数据的账号菜单，给外框的 accountMenu：
 * accountMenu={(trigger) => <AccountSwitcher trigger={trigger} />}
 */
export function AccountSwitcher({
  trigger,
  defaultOpen,
}: {
  trigger: ReactElement;
  defaultOpen?: boolean;
}) {
  const go = useGo();
  const { id } = useAccount();
  return (
    <AccountMenu
      trigger={trigger}
      defaultOpen={defaultOpen}
      accounts={ACCOUNTS}
      current={id}
      onSwitch={store.set}
      onOpenWindow={needsShell}
      onAdd={() => go("账号_登录")}
      onManage={() => go("偏好设置_常规", { preference: "account" })}
      onSignOut={() => {
        store.set(ACCOUNTS[0].id);
        go("账号_登录");
      }}
    />
  );
}

/** 换了账号，里面整个换成那个账号的：内容、搜索词、选中的都各留各的，换回来还是原样 */
export function PerAccount({
  children,
}: {
  children: (documents: readonly DocumentItem[]) => ReactNode;
}) {
  const { id } = useAccount();
  const [kept] = useKept("accounts", () => new Map<string, Kept>());
  let own = kept.get(id);
  if (!own) {
    own = new Map();
    kept.set(id, own);
  }
  return (
    <KeptContext key={id} value={own}>
      {children(documentsOf(id))}
    </KeptContext>
  );
}
