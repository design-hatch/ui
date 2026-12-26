import { useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar } from "@/components/ui/bottom-bar";
import { ContextMenu } from "@/components/ui/context-menu";
import { Dialog } from "@/components/ui/dialog";
import { FlatList } from "@/components/ui/flat-list";
import { FileTextIcon, ImageIcon, SearchIcon, TrashIcon } from "@/components/ui/icons";
import { type IconComponent, useColor } from "@/components/ui/lib";
import { ListItem } from "@/components/ui/list";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import {
  BellIcon,
  BookOpenIcon,
  CircleCheckIcon,
  CircleIcon,
  CookingPotIcon,
  FolderIcon,
  FolderInputIcon,
  ListChecksIcon,
  MusicIcon,
  PencilIcon,
  ShareIcon,
  SheetIcon,
  StarIcon,
} from "../sample-icons";

export type SampleFile = { icon: IconComponent; name: string; time: string };

export const FILES: readonly SampleFile[] = [
  { icon: FileTextIcon, name: "会议记录", time: "今天 10:24" },
  { icon: ImageIcon, name: "旅行照片", time: "昨天 18:02" },
  { icon: SheetIcon, name: "预算表", time: "12月21日" },
  { icon: FolderIcon, name: "设计素材", time: "12月20日" },
  { icon: BookOpenIcon, name: "读书笔记", time: "12月15日" },
  { icon: ImageIcon, name: "活动海报", time: "12月12日" },
  { icon: MusicIcon, name: "课程录音", time: "12月8日" },
  { icon: CookingPotIcon, name: "菜谱合集", time: "12月3日" },
];

export type FilesPageProps = {
  files: readonly SampleFile[];
  /** 打开时已经长按弹出菜单的那一条 */
  startMenu?: string;
  /** 打开时已经选中的几条，传了就停在批量选择 */
  startSelected?: readonly string[];
  /** 打开时已经在问要不要删除，和 startSelected 一起用 */
  startConfirming?: boolean;
  onSearch: () => void;
  onNotifications: () => void;
  onOpen: (file: SampleFile) => void;
  onRename: (file: SampleFile) => void;
  onShare: (files: readonly SampleFile[]) => void;
  onMove: (files: readonly SampleFile[]) => void;
  onFavorite: (files: readonly SampleFile[]) => void;
  /** 已经确认过了才调用 */
  onDelete: (files: readonly SampleFile[]) => void;
  /** 进入、退出批量选择。选择时底部换成操作栏，外面要把标签栏收起来 */
  onSelectingChange: (selecting: boolean) => void;
};

/** 设计稿“列表”：长按菜单、批量选择、批量删除确认。底部标签栏由外面放 */
export function FilesPage({
  files,
  startMenu,
  startSelected,
  startConfirming = false,
  onSearch,
  onNotifications,
  onOpen,
  onRename,
  onShare,
  onMove,
  onFavorite,
  onDelete,
  onSelectingChange,
}: FilesPageProps) {
  const insets = useSafeAreaInsets();
  const { scrolled, onScroll } = useScrolled();
  /** 选中的几条，null 是没在选 */
  const [selected, setSelected] = useState(startSelected ?? null);
  const [confirming, setConfirming] = useState(startConfirming);
  const selecting = selected !== null;
  const chosen = files.filter((file) => selected?.includes(file.name));
  const none = chosen.length === 0;
  const all = chosen.length === files.length;

  const start = (file: SampleFile) => {
    setSelected([file.name]);
    onSelectingChange(true);
  };
  const stop = () => {
    setConfirming(false);
    setSelected(null);
    onSelectingChange(false);
  };
  const toggle = ({ name }: SampleFile) => {
    // 改了选中的几条，就不再问原来那几条
    setConfirming(false);
    setSelected((now) =>
      now?.includes(name) ? now.filter((other) => other !== name) : [...(now ?? []), name],
    );
  };

  // Android 的返回一次只退一步：先取消确认，再退出批量选择
  useEffect(() => {
    if (!selecting) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (confirming) setConfirming(false);
      else {
        setSelected(null);
        onSelectingChange(false);
      }
      return true;
    });
    return () => back.remove();
  }, [selecting, confirming, onSelectingChange]);

  // 从长按菜单里删除一条时，再问一次。对话框淡出时还要写着名字，所以和开关分开记
  const [target, setTarget] = useState<SampleFile>();
  const [asking, setAsking] = useState(false);

  return (
    <View className="flex-1 bg-ui-bg-surface">
      {selecting ? (
        <TopBar
          surface
          variant="select"
          title={`已选 ${chosen.length} 项`}
          scrolled={scrolled}
          onClose={stop}
          action={{
            label: all ? "取消全选" : "全选",
            onPress: () => {
              setConfirming(false);
              setSelected(all ? [] : files.map((file) => file.name));
            },
          }}
        />
      ) : (
        <TopBar
          surface
          variant="root"
          title="文件"
          scrolled={scrolled}
          actions={[
            { icon: SearchIcon, label: "搜索", onPress: onSearch },
            { icon: BellIcon, label: "通知", onPress: onNotifications },
          ]}
        />
      )}
      <FlatList
        data={files}
        keyExtractor={(file) => file.name}
        divider="inset-icon"
        onScroll={onScroll}
        // 标签栏和操作栏都是 72 高，最后一条停在它上方 16
        contentContainerStyle={{ paddingBottom: insets.bottom + 88 }}
        renderItem={({ item }) => (
          <ContextMenu
            disabled={selecting}
            defaultOpen={item.name === startMenu}
            groups={[
              [
                { label: "重命名", icon: PencilIcon, onPress: () => onRename(item) },
                { label: "分享", icon: ShareIcon, onPress: () => onShare([item]) },
                { label: "多选", icon: ListChecksIcon, onPress: () => start(item) },
              ],
              [
                {
                  label: "删除",
                  icon: TrashIcon,
                  danger: true,
                  onPress: () => {
                    setTarget(item);
                    setAsking(true);
                  },
                },
              ],
            ]}
          >
            <ListItem
              icon={item.icon}
              title={item.name}
              description={item.time}
              selected={selected?.includes(item.name)}
              trailing={selecting ? <Mark selected={selected.includes(item.name)} /> : undefined}
              onPress={() => (selecting ? toggle(item) : onOpen(item))}
            />
          </ContextMenu>
        )}
      />
      {selecting && (
        <BottomBar
          variant="select"
          className="absolute inset-x-0 bottom-0"
          items={[
            { icon: ShareIcon, label: "分享", disabled: none, onPress: () => onShare(chosen) },
            { icon: FolderInputIcon, label: "移动", disabled: none, onPress: () => onMove(chosen) },
            { icon: StarIcon, label: "收藏", disabled: none, onPress: () => onFavorite(chosen) },
            {
              icon: TrashIcon,
              label: "删除",
              danger: true,
              disabled: none,
              onPress: () => setConfirming(true),
            },
          ]}
          confirm={
            confirming
              ? {
                  title: `删除这 ${chosen.length} 项？`,
                  description: "删除后不能恢复。",
                  primary: {
                    label: `删除 ${chosen.length} 项`,
                    onPress: () => {
                      stop();
                      onDelete(chosen);
                    },
                  },
                  onCancel: () => setConfirming(false),
                }
              : undefined
          }
        />
      )}
      <Dialog
        danger
        visible={asking}
        title={`删除“${target?.name}”？`}
        message="删除后不能恢复。"
        primary={{
          label: "删除",
          onPress: () => {
            setAsking(false);
            if (target) onDelete([target]);
          },
        }}
        secondary={{ label: "取消", onPress: () => setAsking(false) }}
      />
    </View>
  );
}

/** 每一条右边的圆圈，选中的换成勾。读屏念的是整行的“已选中” */
function Mark({ selected }: { selected: boolean }) {
  const color = useColor(selected ? "brand-text" : "text-tertiary");
  const Icon = selected ? CircleCheckIcon : CircleIcon;
  return <Icon size={22} color={color} />;
}
