import { useEffect, useState } from "react";
import { View } from "react-native";
import { TabBar, type TabBarItem } from "@ui/mobile-soft/tab-bar";
import { toast } from "@ui/mobile-soft/toast";
import { FolderIcon } from "../../sample-icons";
import { ALBUMS } from "../../samples/albums";
import { CITIES } from "../../samples/cities";
import { OLDER_POSTS, POSTS } from "../../samples/data";
import { LONG_WAIT, useSamplePages, wait } from "../../samples/fake-load";
import { FAVORITES, OLDER_FAVORITES } from "../../samples/favorites";
import { FILES } from "../../samples/files";
import { MESSAGE_GROUPS, MESSAGES } from "../../samples/messages";
import { TABS } from "../../samples/tabs";
import { soon } from "../../soon";
import { AlbumsPage } from "../albums";
import { CitiesPage } from "../cities";
import { FavoritesPage } from "../favorites";
import { FilesPage, type FilesPageProps, type SampleFile } from "../files";
import { MessageGroupsPage } from "../message-groups";
import { type Message, MessagesPage, type MessagesPageProps } from "../messages";
import type { Screens } from "../names";
import { RecommendPage } from "../recommend";

export const LIST: Screens<"列表"> = {
  "列表_通栏 · 加载更多": ({ onBack }) => <Favorites onBack={onBack} />,
  "列表_卡片 · 加载更多": ({ onBack }) => <Recommend onBack={onBack} />,
  列表_下拉刷新: () => <Messages startRefreshing />,
  列表_分组: ({ onBack }) => (
    <MessageGroupsPage groups={MESSAGE_GROUPS} onBack={onBack} onWrite={soon} onOpen={soon} />
  ),
  列表_字母索引: ({ onBack }) => (
    <CitiesPage cities={CITIES} startLetter="E" onBack={onBack} onSelect={soon} />
  ),
  列表_宫格: ({ onBack }) => (
    <AlbumsPage albums={ALBUMS} onBack={onBack} onAdd={soon} onOpen={soon} />
  ),
  列表_左滑操作: () => <Messages loadMore="end" startOpen={{ name: "李四", stage: "open" }} />,
  "列表_左滑 · 确认删除": () => (
    <Messages loadMore="end" startOpen={{ name: "李四", stage: "confirm" }} />
  ),
  列表_已删除: () => <Messages loadMore="end" startDeleted="李四" />,
  // 设计稿这一屏只画了前 7 个文件
  列表_长按菜单: () => <Files startFiles={FILES.slice(0, 7)} startMenu="旅行照片" />,
  列表_批量选择: () => <Files startSelected={CHOSEN} />,
  "列表_批量删除 · 确认": () => <Files startSelected={CHOSEN} startConfirming />,
};

const CHOSEN = ["会议记录", "旅行照片", "设计素材"];

function Favorites({ onBack }: { onBack?: () => void }) {
  const pages = useSamplePages(FAVORITES, OLDER_FAVORITES);
  return <FavoritesPage {...pages} startAtEnd onBack={onBack} onSearch={soon} onOpen={soon} />;
}

function Recommend({ onBack }: { onBack?: () => void }) {
  const pages = useSamplePages(POSTS, OLDER_POSTS);
  return <RecommendPage {...pages} startAtEnd onBack={onBack} onSearch={soon} onOpen={soon} />;
}

/** 设计稿这几屏的“消息”上没有未读数 */
const MESSAGE_TABS = TABS.map((tab) => ({ ...tab, unread: undefined }));

function Messages({
  startDeleted,
  ...props
}: Pick<MessagesPageProps, "startRefreshing" | "startOpen" | "loadMore"> & {
  /** 打开时刚删掉的那一条 */
  startDeleted?: string;
}) {
  const [messages, setMessages] = useState(
    MESSAGES.filter((message) => message.name !== startDeleted),
  );
  const [refreshed, setRefreshed] = useState(!props.startRefreshing);
  const remove = ({ name }: Pick<Message, "name">) => {
    setMessages((all) => all.filter((message) => message.name !== name));
    toast.success(`已删除和${name}的对话`);
  };
  useEffect(() => {
    if (startDeleted !== undefined) toast.success(`已删除和${startDeleted}的对话`);
  }, [startDeleted]);
  return (
    <View className="flex-1">
      <MessagesPage
        {...props}
        messages={messages}
        onRefresh={async () => {
          // 打开时就在刷新的那一次多停一会儿
          await wait(refreshed ? 1500 : LONG_WAIT);
          setRefreshed(true);
        }}
        onSearch={soon}
        onNotifications={soon}
        onOpen={soon}
        onRead={({ name }) => toast.text(`${name}的消息已读`)}
        onDelete={remove}
      />
      <TabBar
        items={MESSAGE_TABS}
        value="messages"
        onValueChange={soon}
        className="absolute inset-x-0 bottom-0"
      />
    </View>
  );
}

/** 设计稿这几屏的第二个标签是“文件” */
const FILE_TABS: readonly TabBarItem[] = TABS.map((tab) =>
  tab.value === "discover" ? { value: "files", label: "文件", icon: FolderIcon } : tab,
);

function Files({
  startFiles = FILES,
  ...props
}: Pick<FilesPageProps, "startMenu" | "startSelected" | "startConfirming"> & {
  startFiles?: readonly SampleFile[];
}) {
  const [files, setFiles] = useState(startFiles);
  const [selecting, setSelecting] = useState(props.startSelected !== undefined);
  const remove = (removed: readonly SampleFile[]) => {
    setFiles((all) => all.filter((file) => !removed.includes(file)));
    toast.success(`已删除 ${removed.length} 项`);
  };
  return (
    <View className="flex-1">
      <FilesPage
        {...props}
        files={files}
        onSearch={soon}
        onNotifications={soon}
        onOpen={soon}
        onRename={soon}
        onShare={soon}
        onMove={soon}
        onFavorite={soon}
        onDelete={remove}
        onSelectingChange={setSelecting}
      />
      {!selecting && (
        <TabBar
          items={FILE_TABS}
          value="files"
          onValueChange={soon}
          className="absolute inset-x-0 bottom-0"
        />
      )}
    </View>
  );
}
