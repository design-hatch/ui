import { Link } from "lucide-react";
import { useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Divider } from "@/components/ui/divider";
import { FormItem } from "@/components/ui/form-item";
import { SelectField } from "@/components/ui/select-field";
import { TagInput } from "@/components/ui/tag-input";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { useLeaveGuard } from "./leave-dialog";
import { canInvite, INVITE_MAX, inviteError, type OrgPerson, tidyEmails } from "./people.ts";
import { Pair } from "./use-form";

export type Invite = {
  emails: readonly string[];
  role: string;
  department: string;
  note: string;
};

export type InviteLink = {
  url: string;
  /** 几天内有效 */
  days: number;
  /** 用链接加入的是什么角色 */
  role: string;
};

const NOTE_MAX = 200;
const optionsOf = (names: readonly string[]) => names.map((name) => ({ value: name, label: name }));

/** 邀请成员：一次填多个邮箱，一起选好角色和部门；也可以复制一个有期限的链接发给对方 */
export function InviteDialog({
  open,
  onOpenChange,
  first = [],
  people,
  roles,
  departments,
  role: firstRole,
  department: firstDepartment,
  link,
  onInvite,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 打开时已经填好的邮箱 */
  first?: readonly string[];
  /** 已经是成员的和邀请过的，不能再邀请 */
  people: readonly OrgPerson[];
  roles: readonly string[];
  departments: readonly string[];
  /** 默认选哪个 */
  role: string;
  department: string;
  link: InviteLink;
  onInvite: Request<[invite: Invite]>;
}) {
  const start = (emails: readonly string[]) => ({
    emails,
    role: firstRole,
    department: firstDepartment,
    note: "",
  });
  const [form, setForm] = useState<Invite>(() => start(first));
  /** 点过发送。空着的到这时候才说 */
  const [checked, setChecked] = useState(false);
  const [repeated, setRepeated] = useState<readonly string[]>([]);
  const [failure, setFailure] = useState<string>();
  const [busy, setBusy] = useState(false);
  /** 浏览器不让写剪贴板，把链接露出来让人自己复制 */
  const [byHand, setByHand] = useState(false);
  const { emails, role, department, note } = form;

  const close = () => {
    onOpenChange(false);
    setForm(start([]));
    setChecked(false);
    setRepeated([]);
    setFailure(undefined);
    setByHand(false);
  };
  const { leave, guard } = useLeaveGuard(emails.length > 0 || note.trim() !== "", close, {
    description: "邀请还没有发送，关闭后填好的内容会丢失。",
  });

  const problem = inviteError(people, emails);
  const error = emails.length > 0 || checked ? problem : undefined;
  const noteError = Array.from(note).length > NOTE_MAX ? `附言最多 ${NOTE_MAX} 个字` : undefined;
  const submit = async () => {
    setChecked(true);
    if (busy || problem || noteError) return;
    setBusy(true);
    setFailure(undefined);
    const reason = await attempt(() => onInvite({ ...form, note: note.trim() }));
    setBusy(false);
    if (reason) setFailure(reason);
    else close();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      toast.success(`链接已复制，${link.days} 天内有效`);
      setByHand(false);
    } catch {
      setByHand(true);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title="邀请成员"
      size="lg"
      busy={busy}
      onSubmit={submit}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={leave}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            发送邀请
          </Button>
        </>
      }
    >
      {failure && <Banner tone="error" title={`没有发送：${failure}`} />}
      <FormItem
        label="邮箱"
        required
        error={error}
        disabled={busy}
        description={
          repeated.length > 0
            ? `${repeated.map((email) => `“${email}”`).join("、")}已经填过，没有重复添加。`
            : `用逗号或回车隔开，一次最多 ${INVITE_MAX} 个。`
        }
      >
        <TagInput
          spaced
          placeholder="输入邮箱，按回车添加"
          value={emails}
          onValueChange={(next) => {
            const tidy = tidyEmails(next);
            setForm({ ...form, emails: tidy.emails });
            setRepeated(tidy.repeated);
          }}
          onRepeat={(again) => again.length > 0 && setRepeated(again)}
          validate={(email) => canInvite(people, email)}
        />
      </FormItem>
      <Pair>
        <FormItem label="角色" required disabled={busy}>
          <SelectField
            options={optionsOf(roles)}
            value={role}
            onValueChange={(next) => setForm({ ...form, role: next })}
          />
        </FormItem>
        <FormItem label="部门" required disabled={busy}>
          <SelectField
            options={optionsOf(departments)}
            value={department}
            onValueChange={(next) => setForm({ ...form, department: next })}
          />
        </FormItem>
      </Pair>
      <FormItem label="附言" error={noteError} disabled={busy}>
        <TextArea
          placeholder="写一句话告诉对方为什么邀请"
          value={note}
          onValueChange={(next) => setForm({ ...form, note: next })}
          max={NOTE_MAX}
        />
      </FormItem>
      <Divider />
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-ui-md font-medium text-ui-text-primary">用链接邀请</p>
            <p role="status" className="text-ui-sm text-ui-text-secondary">
              {byHand
                ? "浏览器没有允许复制，请选中下面的链接自己复制。"
                : `${link.days} 天内有效，加入后是${link.role}。`}
            </p>
          </div>
          <Button type="button" variant="outline" icon={Link} onClick={copy}>
            复制链接
          </Button>
        </div>
        {byHand && (
          <TextField
            readOnly
            aria-label="邀请链接"
            value={link.url}
            onValueChange={() => {}}
            onFocus={({ currentTarget }) => currentTarget.select()}
          />
        )}
      </div>
      {guard}
    </Dialog>
  );
}
