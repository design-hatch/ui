import { type ComponentProps, useState } from "react";
import { toast } from "@/components/ui/toast";
import { ACCOUNT } from "../../samples/account";
import { fakeRequest } from "../../samples/fake-request";
import {
  INVITE_LINK,
  INVITED,
  MY_ID,
  PEOPLE,
  PEOPLE_DEPARTMENTS,
  PEOPLE_ROLES,
} from "../../samples/people";
import { LOG_PEOPLE, LOGS } from "../../samples/logs";
import { ROLE_MODULES, ROLE_USERS, ROLES } from "../../samples/roles";
import { DEVICES, ORG_FACTS, ORG_SETTINGS, PROFILE } from "../../samples/settings";
import { APPEARANCES, setAppearance, useAppearance } from "../../theme";
import type { Screens } from "../names";
import { OrgMembers } from "../org-members";
import { type LogEntry, sourceOf } from "../logs";
import { OperationLogs } from "../operation-logs";
import type { OrgPerson } from "../people";
import { ORG_SECTIONS, type OrgSection, OrgSettings } from "../org-settings";
import { ProfileSettings } from "../profile-settings";
import { RolePermissions } from "../role-permissions";
import { exportRows } from "./exports";
import { Guarded } from "./guarded";
import { inFrame } from "./in-frame";
import { useGo } from "./use-go";

const NOW = "2026-12-23 14:30";

const exportPeople = exportRows<OrgPerson>("导出成员", {
  name: ["姓名", ({ name }) => name],
  email: ["邮箱", ({ email }) => email],
  department: ["部门", ({ department }) => department],
  role: ["角色", ({ role }) => role],
  state: ["状态", ({ state }) => state],
  seen: ["上次登录", ({ seen }) => seen],
});

const exportLogs = exportRows<LogEntry>("导出操作日志", {
  time: ["时间", ({ time }) => time],
  by: ["操作人", ({ by }) => by],
  action: ["动作", ({ action }) => action],
  target: ["对象", ({ target }) => target],
  source: ["来源", sourceOf],
  result: ["结果", ({ failure }) => (failure ? `失败：${failure}` : "成功")],
  id: ["编号", ({ id }) => id],
});

function Members({ inviting }: { inviting?: readonly string[] }) {
  const go = useGo();
  return (
    <OrgMembers
      people={PEOPLE}
      departments={PEOPLE_DEPARTMENTS}
      roles={PEOPLE_ROLES}
      me={MY_ID}
      now={NOW}
      link={{ url: INVITE_LINK, days: 7, role: "查看者" }}
      inviting={inviting}
      requests={{
        invite: () => fakeRequest(1200),
        resend: () => fakeRequest(),
        save: () => fakeRequest(),
        setState: () => fakeRequest(),
        remove: () => fakeRequest(),
        resetPassword: () => fakeRequest(),
      }}
      onImport={() => go("数据_上传文件")}
      onExport={exportPeople}
    />
  );
}

const MEMBERS_AT = {
  current: "people",
  crumbs: [{ label: "成员" }, { label: "全部成员" }],
};

/** 换分类时，面包屑跟着变 */
function Settings() {
  const go = useGo();
  const [section, setSection] = useState<OrgSection>("security");
  return inFrame(
    <Guarded>
      {(onUnsavedChange) => (
        <OrgSettings
          section={section}
          onSectionChange={setSection}
          settings={ORG_SETTINGS}
          facts={ORG_FACTS}
          now={NOW}
          onSave={() => fakeRequest()}
          onBackUp={() => fakeRequest(1600)}
          onSignOutAll={() => fakeRequest(1200)}
          onSignedOut={() => go("账号_登录")}
          onShowBills={() => toast.text("这里还没做")}
          onUnsavedChange={onUnsavedChange}
        />
      )}
    </Guarded>,
    {
      current: "settings",
      crumbs: [
        { label: "设置" },
        { label: ORG_SECTIONS.find(({ value }) => value === section)?.label ?? "" },
      ],
    },
  );
}

function Profile() {
  const appearance = useAppearance();
  return (
    <Guarded>
      {(onUnsavedChange) => (
        <ProfileSettings
          values={PROFILE}
          email={ACCOUNT.email}
          devices={DEVICES}
          now={NOW}
          appearance={appearance}
          appearances={APPEARANCES}
          onAppearanceChange={setAppearance}
          onSave={() => fakeRequest()}
          onUploadAvatar={() => fakeRequest(1500)}
          onChangePassword={() => fakeRequest(1200)}
          onSignOutDevice={() => fakeRequest()}
          onUnsavedChange={onUnsavedChange}
        />
      )}
    </Guarded>
  );
}

const roles = (at: Pick<ComponentProps<typeof RolePermissions>, "role" | "removing">) =>
  inFrame(
    <Guarded>
      {(onUnsavedChange) => (
        <RolePermissions
          {...at}
          roles={ROLES}
          modules={ROLE_MODULES}
          users={ROLE_USERS}
          onSave={() => fakeRequest()}
          onCreate={() => fakeRequest()}
          onRemove={() => fakeRequest()}
          onUnsavedChange={onUnsavedChange}
        />
      )}
    </Guarded>,
    { current: "roles", crumbs: [{ label: "成员" }, { label: "角色权限" }] },
  );

export const SYSTEM = {
  系统_成员: () => inFrame(<Members />, MEMBERS_AT),
  系统_邀请成员: () => inFrame(<Members inviting={INVITED} />, MEMBERS_AT),
  系统_角色权限: () => roles({ role: "editor" }),
  系统_删除角色: () => roles({ role: "reviewer", removing: "viewer" }),
  系统_操作日志: () =>
    inFrame(
      <OperationLogs
        logs={LOGS}
        people={LOG_PEOPLE}
        today={NOW.slice(0, 10)}
        onExport={exportLogs}
      />,
      { current: "logs", crumbs: [{ label: "操作日志" }] },
    ),
  系统_系统设置: () => <Settings />,
  系统_个人设置: () => inFrame(<Profile />, { current: "", crumbs: [{ label: "个人设置" }] }),
} satisfies Screens;
