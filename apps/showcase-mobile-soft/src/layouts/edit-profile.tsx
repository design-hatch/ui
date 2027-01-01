import { type ReactNode, useState } from "react";
import type { ImageSourcePropType } from "react-native";
import { AvatarUpload, type AvatarUploadProps } from "../components/avatar-upload";
import { BottomSheet } from "@ui/mobile-soft/bottom-sheet";
import { MapPinIcon } from "@ui/mobile-soft/icons";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Picker, type PickerNode } from "@ui/mobile-soft/picker";
import { TextArea } from "@ui/mobile-soft/text-area";
import { TextField } from "@ui/mobile-soft/text-field";
import { toast } from "@ui/mobile-soft/toast";
import { Button } from "@ui/mobile-soft/button";
import { CakeIcon, TextQuoteIcon, UserRoundIcon, VenusAndMarsIcon } from "../sample-icons";
import { SettingsFrame } from "./settings-frame";
import { attempt, type Outcome } from "./attempt";

export type Profile = {
  nickname: string;
  bio: string;
  /** 没填就不传，下面几项都一样 */
  gender?: "female" | "male";
  birthday?: { month: number; day: number };
  /** 从上级到下级，对应 regions 里的 value */
  region?: readonly string[];
};

const EMPTY = "未填写";

const GENDERS = [
  { value: "female", label: "女" },
  { value: "male", label: "男" },
  { value: "", label: "不填写" },
] as const;

/** 2 月写到 29 日 */
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const BIRTHDAYS: readonly PickerNode[] = DAYS.map((days, month) => ({
  value: String(month + 1),
  label: `${month + 1}月`,
  children: Array.from({ length: days }, (_, day) => ({
    value: String(day + 1),
    label: `${day + 1}日`,
  })),
}));

/** 只写最后一级，例如“杭州” */
function regionLabel(regions: readonly PickerNode[], path: readonly string[] = []) {
  let nodes: readonly PickerNode[] | undefined = regions;
  let label: string | undefined;
  for (const value of path) {
    const node: PickerNode | undefined = nodes?.find((item) => item.value === value);
    label = node?.label;
    nodes = node?.children;
  }
  return label;
}

/** 设计稿“设置_个人资料”：点哪一项改哪一项，改完马上生效 */
export function EditProfilePage({
  initialProfile,
  avatar,
  avatarState,
  regions,
  onBack,
  onChangeAvatar,
  onRetryAvatar,
  onSave,
}: {
  initialProfile: Profile;
  avatar?: ImageSourcePropType;
  avatarState?: AvatarUploadProps["state"];
  /** 所在地区能选的，例如省和市 */
  regions: readonly PickerNode[];
  onBack: () => void;
  /** 打开相册，选好以后去裁剪 */
  onChangeAvatar: () => void;
  onRetryAvatar: () => void;
  onSave: (patch: Partial<Profile>) => Outcome;
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [editing, setEditing] = useState<keyof Profile>();
  const close = () => setEditing(undefined);
  const edit = (key: keyof Profile) => () => setEditing(key);

  const saveText = async (patch: Partial<Profile>) => {
    const reason = await attempt(() => onSave(patch), "没有保存成功，请检查网络后重试");
    if (reason !== undefined) return reason;
    setProfile((now) => ({ ...now, ...patch }));
    close();
  };
  /** 滚轮选好就收起，先写上新的，没存上再换回来 */
  const savePick = async (patch: Partial<Profile>) => {
    const before = profile;
    setProfile({ ...profile, ...patch });
    const reason = await attempt(() => onSave(patch), "没有保存成功，请重试");
    if (reason === undefined) return;
    setProfile(before);
    toast.error(reason);
  };

  const { nickname, bio, gender, birthday, region } = profile;
  return (
    <SettingsFrame title="个人资料" onBack={onBack}>
      <AvatarUpload
        image={avatar}
        state={avatarState}
        onPress={onChangeAvatar}
        onRetry={onRetryAvatar}
        className="self-center pt-2"
      />
      <ListGroup title="所有人可见" divider={50}>
        <ListItem icon={UserRoundIcon} title="昵称" value={nickname} onPress={edit("nickname")} />
        <ListItem
          icon={TextQuoteIcon}
          title="简介"
          description={bio || EMPTY}
          onPress={edit("bio")}
        />
      </ListGroup>
      <ListGroup title="只有自己可见" divider={50}>
        <ListItem
          icon={VenusAndMarsIcon}
          title="性别"
          value={GENDERS.find(({ value }) => value === gender)?.label ?? EMPTY}
          onPress={edit("gender")}
        />
        <ListItem
          icon={CakeIcon}
          title="生日"
          value={birthday ? `${birthday.month}月${birthday.day}日` : EMPTY}
          onPress={edit("birthday")}
        />
        <ListItem
          icon={MapPinIcon}
          title="所在地区"
          value={regionLabel(regions, region) ?? EMPTY}
          onPress={edit("region")}
        />
      </ListGroup>

      <TextSheet
        visible={editing === "nickname"}
        title="修改昵称"
        value={nickname}
        check={(text) => (text.trim() === "" ? "请填写昵称" : undefined)}
        onClose={close}
        onSave={(text) => saveText({ nickname: text.trim() })}
      >
        {({ value, error, onChange, onSubmit }) => (
          <TextField
            autoFocus
            label="昵称"
            helper="最多 12 个字"
            maxLength={12}
            value={value}
            error={error}
            onChangeText={onChange}
            returnKeyType="done"
            onSubmitEditing={({ nativeEvent }) => onSubmit(nativeEvent.text)}
          />
        )}
      </TextSheet>
      <TextSheet
        visible={editing === "bio"}
        title="修改简介"
        value={bio}
        onClose={close}
        onSave={(text) => saveText({ bio: text.trim() })}
      >
        {({ value, error, onChange }) => (
          <TextArea
            autoFocus
            label="简介"
            maxLength={60}
            value={value}
            error={error}
            onChangeText={onChange}
          />
        )}
      </TextSheet>
      <Picker
        type="list"
        visible={editing === "gender"}
        title="选择性别"
        options={GENDERS}
        value={gender}
        onClose={close}
        onConfirm={(value) =>
          savePick({ gender: GENDERS.find((item) => item.value === value)?.value || undefined })
        }
      />
      <Picker
        type="cascade"
        visible={editing === "birthday"}
        title="选择生日"
        options={BIRTHDAYS}
        value={birthday && [String(birthday.month), String(birthday.day)]}
        onClose={close}
        onConfirm={([month, day]) =>
          savePick({ birthday: { month: Number(month), day: Number(day) } })
        }
      />
      <Picker
        type="cascade"
        visible={editing === "region"}
        title="选择所在地区"
        options={regions}
        value={region}
        onClose={close}
        onConfirm={(value) => savePick({ region: value })}
      />
    </SettingsFrame>
  );
}

type TextInputState = {
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
  /** 按键盘提交时传事件里的文字：打得快时它比 value 先到 */
  onSubmit: (value: string) => void;
};

/** 改一段文字的弹层：每次打开都从现在的内容开始，存好了才收起 */
function TextSheet({
  visible,
  title,
  value,
  check,
  onClose,
  onSave,
  children,
}: {
  visible: boolean;
  title: string;
  value: string;
  /** 写得不对时返回原因 */
  check?: (value: string) => string | undefined;
  onClose: () => void;
  onSave: (value: string) => Outcome;
  children: (input: TextInputState) => ReactNode;
}) {
  const [draft, setDraft] = useState(value);
  // 记下是哪段文字没存上，改了就不再显示
  const [failed, setFailed] = useState<{ text: string; reason: string }>();
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState(visible);
  if (opened !== visible) {
    setOpened(visible);
    if (visible) {
      setDraft(value);
      setFailed(undefined);
    }
  }
  const save = async (text: string) => {
    if (busy) return;
    let reason = check?.(text);
    if (reason === undefined) {
      setBusy(true);
      reason = await onSave(text);
      setBusy(false);
    }
    setFailed(reason === undefined ? undefined : { text, reason });
  };
  return (
    <BottomSheet
      visible={visible}
      title={title}
      onClose={onClose}
      actions={
        <Button
          label={busy ? "正在保存" : "保存"}
          onPress={() => save(draft)}
          status={busy ? "loading" : "idle"}
        />
      }
    >
      {children({
        value: draft,
        error: failed?.text === draft ? failed.reason : undefined,
        onChange: (text) => {
          if (!busy) setDraft(text);
        },
        onSubmit: save,
      })}
    </BottomSheet>
  );
}
