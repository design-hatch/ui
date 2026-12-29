import type { Screens } from "../names";
import { AccountSwitcher, PerAccount, useAccount } from "./account-switcher";
import { InboxWindow } from "./inbox-window";
import { NoticeBell } from "./notice-bell";
import { useOpening } from "./use-opening";

function SwitchAccount() {
  const account = useAccount();
  const opening = useOpening();
  return (
    <PerAccount>
      {(documents) => (
        <InboxWindow
          documents={documents}
          frame={{
            account,
            accountMenu: (trigger) => <AccountSwitcher trigger={trigger} defaultOpen={opening} />,
            bell: (trigger) => <NoticeBell trigger={trigger} />,
          }}
        />
      )}
    </PerAccount>
  );
}

export default {
  账号_切换账号: SwitchAccount,
} satisfies Screens;
