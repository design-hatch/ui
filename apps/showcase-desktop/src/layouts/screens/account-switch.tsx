import type { Screens } from "../names";
import { AccountSwitcher } from "./account-switcher";
import { InboxWindow } from "./inbox-window";
import { useOpening } from "./use-opening";

function SwitchAccount() {
  const opening = useOpening();
  return (
    <InboxWindow
      frame={{
        accountMenu: (trigger) => <AccountSwitcher trigger={trigger} defaultOpen={opening} />,
      }}
    />
  );
}

export default {
  账号_切换账号: SwitchAccount,
} satisfies Screens;
