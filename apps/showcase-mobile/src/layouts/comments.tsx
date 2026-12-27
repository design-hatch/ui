import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Pressable,
  type SectionList,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CommentItem, type CommentReply } from "@/components/ui/comment-item";
import { ContextMenu } from "@/components/ui/context-menu";
import { FlatList, type FlatListSection } from "@/components/ui/flat-list";
import { CopyIcon } from "@/components/ui/icons";
import { MessageInput } from "@/components/ui/message-input";
import { move, usePresence } from "@/components/ui/motion";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { toast } from "@/components/ui/toast";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import { FlagIcon } from "../sample-icons";
import { type Report, ReportSheet } from "./report-sheet";

export type Comment = {
  id: string;
  name: string;
  text: string;
  time: string;
  /** 名称旁边的标签，例如“发起人” */
  author?: string;
  liked?: boolean;
  likes: number;
  replies: readonly CommentReply[];
};
type Sort = "hot" | "new";

/** 一个活动的评论。放在页面外面，离开再回来还在 */
export type Thread = {
  /** 按最热排 */
  comments: readonly Comment[];
  /** 自己刚写的 */
  mine: readonly Comment[];
  /** 一共几条，算上还没加载的 */
  total: number;
  /** 屏蔽了谁 */
  blocked: readonly string[];
};

/** 示例里自己说的话都记在这个名字下，显示时换成现在的昵称 */
const ME = "张三";
const SORTS: readonly { value: Sort; label: string }[] = [
  { value: "hot", label: "最热" },
  { value: "new", label: "最新" },
];

/** 按最热排；倒过来正好是最新 */
const COMMENTS: readonly Comment[] = [
  {
    id: "lin",
    name: "小林",
    text: "江边那段有点晒，记得带帽子。",
    time: "昨天 18:20",
    liked: true,
    likes: 13,
    replies: [
      { id: "1", name: ME, text: "好的，谢谢提醒！" },
      { id: "2", name: "小周", text: "我多带两顶，可以借。" },
      { id: "3", name: "李四", text: "我多带一顶，不用买。" },
      { id: "4", name: "王五", text: "收到。" },
      { id: "5", name: "赵六", text: "周末见。" },
    ],
  },
  {
    id: "yue",
    name: "阿月",
    text: "集合点在公园东门，找蓝色的旗子。",
    time: "昨天 19:02",
    author: "发起人",
    likes: 8,
    replies: [],
  },
  {
    id: "chen",
    name: "老陈",
    text: "第一次参加，8 公里要走多久？",
    time: "昨天 20:15",
    likes: 3,
    replies: [],
  },
  {
    id: "zhou",
    name: "小周",
    text: "有人从城西过来吗？可以一起拼车。",
    time: "今天 08:10",
    likes: 1,
    replies: [],
  },
  // “互动_举报”里被举报的那条，画板上没露出来
  {
    id: "spam",
    name: "用户 8632",
    text: "加我领优惠券，名额不多",
    time: "今天 09:12",
    likes: 0,
    replies: [],
  },
];

export const THREAD: Thread = { comments: COMMENTS, mine: [], total: 128, blocked: [] };

/** 被回复的评论离输入栏这么远 */
const GAP = 40;
/** 顶部栏的高度，不算安全区 */
const BAR = 56;

export type CommentsPageProps = {
  thread: Thread;
  onChange: (update: (now: Thread) => Thread) => void;
  /** 自己的昵称 */
  me?: string;
  /** 发送、点赞和举报之前问一下，返回 false 就先不做，写好的字还在。例如没登录时去登录 */
  allow?: () => boolean;
  /** 打开时正在回复哪一条，已经写了什么 */
  startReplying?: { id: string; draft: string };
  /** 打开时正在举报哪一条，已经选了什么原因 */
  startReporting?: { id: string; reason: string };
  onBack: () => void;
  onCopy: () => void;
};

/** 设计稿“互动”：评论、写评论、举报 */
export function CommentsPage({
  thread,
  onChange,
  me = ME,
  allow = () => true,
  startReplying,
  startReporting,
  onBack,
  onCopy,
}: CommentsPageProps) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const { comments, mine, total, blocked } = thread;
  /** 改其中几条，自己写的也算 */
  const edit = (change: (comment: Comment) => Comment) =>
    onChange((now) => ({ ...now, comments: now.comments.map(change), mine: now.mine.map(change) }));
  const [sort, setSort] = useState<Sort>("hot");
  const [expanded, setExpanded] = useState<readonly string[]>([]);
  // 自己刚写的排在最前面，不管怎么排序都看得到
  const all = [...mine, ...(sort === "hot" ? comments : comments.toReversed())];
  const shown = all.filter(({ name }) => !blocked.includes(name));

  const list = useRef<SectionList<Comment, FlatListSection<Comment>>>(null);
  const rows = useRef(new Map<string, ComponentRef<typeof View>>());
  const input = useRef<ComponentRef<typeof MessageInput>>(null);
  const offset = useRef(0);
  const { scrolled, onScroll } = useScrolled();
  const scrollTo = (y: number) => list.current?.getScrollResponder()?.scrollTo({ y });

  const [draft, setDraft] = useState(startReplying?.draft ?? "");
  // 这些字写给谁。没发出去就收起键盘时，和字一起留着
  const [target, setTarget] = useState(startReplying?.id);
  // 正在回复的那一条，和它开始时的位置；收起键盘就没有了
  const [lit, setLit] = useState<{ comment: Comment; y: number; offset: number }>();
  const [litHeight, setLitHeight] = useState(0);
  const [inputTop, setInputTop] = useState(0);
  // 键盘收起时输入栏的位置，也就是最靠下的位置
  const restTop = useRef(0);
  // 收起键盘后列表回到哪里；刚发的回复会被输入栏挡住时，多滚一点让它露出来
  const home = useRef(0);
  const sent = useRef<{ id: string; y: number }>(undefined);
  // 发出去了，等键盘收起
  const clearing = useRef(false);
  // 键盘弹出时，最后几条也要滚得上来，下面先垫高；下次拖动列表时再去掉
  const [padded, setPadded] = useState(false);

  const reply = (id: string) => {
    const comment = all.find((each) => each.id === id);
    const row = rows.current.get(id);
    setTarget(id);
    if (!comment || !row) {
      input.current?.focus();
      return;
    }
    row.measureInWindow((_x, y) => {
      home.current = offset.current;
      setLit({ comment, y, offset: offset.current });
      setPadded(true);
      input.current?.focus();
    });
  };

  // 键盘弹出后，被回复的那条要整条露在输入栏上面、顶部栏下面
  const top = insets.top + BAR + 8;
  const below = lit && litHeight > 0 ? lit.y + litHeight + GAP - inputTop : 0;
  const shift = !lit ? 0 : below > 0 ? below : Math.max(-lit.offset, Math.min(0, lit.y - top));
  const litY = useSharedValue(0);
  useEffect(() => {
    if (!lit) return;
    litY.set(lit.y);
    return () => {
      scrollTo(home.current);
      litY.set(move(lit.y + lit.offset - home.current));
    };
  }, [lit, litY]);
  useEffect(() => {
    if (!lit || shift === 0) return;
    scrollTo(lit.offset + shift);
    litY.set(move(lit.y - shift));
  }, [lit, shift, litY]);
  const dim = usePresence(lit !== undefined);

  const send = () => {
    if (!allow()) return Keyboard.dismiss();
    const text = draft.trim();
    const id = String(Date.now());
    if (target === undefined) {
      const written = { id, name: ME, text, time: "刚刚", likes: 0, replies: [] };
      onChange((now) => ({ ...now, mine: [written, ...now.mine] }));
      scrollTo(0);
    } else {
      edit((comment) =>
        comment.id === target
          ? { ...comment, replies: [...comment.replies, { id, name: ME, text }] }
          : comment,
      );
      setExpanded((before) => [...before, target]);
      sent.current = lit && { id: target, y: lit.y };
    }
    onChange((now) => ({ ...now, total: now.total + 1 }));
    setDraft("");
    setTarget(undefined);
    clearing.current = input.current?.isFocused() ?? false;
    Keyboard.dismiss();
  };

  /** 刚发的回复排进去以后，算出列表要停在哪里才整条看得到 */
  const reveal = (id: string, height: number) => {
    if (sent.current?.id !== id) return;
    home.current += Math.max(0, sent.current.y + height + 8 - restTop.current);
    sent.current = undefined;
    // 键盘已经在收了，上面按原来的位置滚过一次，改到新的位置
    if (!lit) scrollTo(home.current);
  };

  const like = (id: string) => {
    if (!allow()) return;
    edit((comment) =>
      comment.id === id
        ? {
            ...comment,
            liked: !comment.liked,
            likes: comment.likes + (comment.liked ? -1 : 1),
          }
        : comment,
    );
  };

  const [report, setReport] = useState<Report | undefined>(() => {
    const comment = comments.find(({ id }) => id === startReporting?.id);
    return comment && { ...comment, reason: startReporting?.reason, block: false };
  });
  const [reporting, setReporting] = useState(report !== undefined);

  // 下面还有内容，输入栏才有上边缘的影子
  const [content, setContent] = useState(0);
  const [viewport, setViewport] = useState(0);
  const [bottom, setBottom] = useState(0);
  const pad = padded ? window.height : 8;
  const covering = content - pad + 8 - bottom > viewport + 1;

  return (
    <View className="flex-1 bg-ui-bg-surface">
      <TopBar surface title={`评论 ${total}`} scrolled={scrolled} onBack={onBack} />
      <View
        // 回复时只留下被回复的那条，读屏也跳过其余的
        accessibilityElementsHidden={lit !== undefined}
        importantForAccessibility={lit ? "no-hide-descendants" : "auto"}
        className="flex-1"
      >
        <FlatList
          ref={list}
          data={shown}
          divider="inset-avatar"
          keyExtractor={({ id }) => id}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          onScroll={(event) => {
            onScroll(event);
            offset.current = event.nativeEvent.contentOffset.y;
            setBottom(offset.current);
          }}
          onScrollBeginDrag={() => setPadded(false)}
          onLayout={({ nativeEvent }) => setViewport(nativeEvent.layout.height)}
          onContentSizeChange={(_width, height) => setContent(height)}
          contentContainerStyle={{ paddingBottom: pad }}
          ListHeaderComponent={
            <View className="px-4 pb-3 pt-2">
              <SegmentedControl items={SORTS} value={sort} onValueChange={setSort} />
            </View>
          }
          renderItem={({ item: { likes, ...item } }) => (
            <View
              collapsable={false}
              onLayout={({ nativeEvent }) => reveal(item.id, nativeEvent.layout.height)}
              ref={(view) => {
                if (view) rows.current.set(item.id, view);
                else rows.current.delete(item.id);
              }}
            >
              <ContextMenu
                groups={[
                  [{ label: "复制", icon: CopyIcon, onPress: onCopy }],
                  ...(item.name === ME
                    ? []
                    : [
                        [
                          {
                            label: "举报",
                            icon: FlagIcon,
                            onPress: () => {
                              if (!allow()) return;
                              setReport({ ...item, reason: undefined, block: false });
                              setReporting(true);
                            },
                          },
                        ],
                      ]),
                ]}
              >
                <CommentItem
                  {...named(item, me)}
                  likes={likes}
                  onLike={() => like(item.id)}
                  onReply={() => reply(item.id)}
                  expanded={expanded.includes(item.id)}
                  onExpand={() => setExpanded([...expanded, item.id])}
                />
              </ContextMenu>
            </View>
          )}
        />
      </View>
      {dim.mounted && (
        <ReplyingTo
          comment={lit?.comment}
          me={me}
          y={litY}
          progress={dim.progress}
          onHeight={setLitHeight}
        />
      )}
      <View
        onLayout={({ nativeEvent: { layout } }) => {
          setInputTop(layout.y);
          restTop.current = Math.max(restTop.current, layout.y);
        }}
        // 遮罩盖住别的，不盖输入栏
        className="z-30"
      >
        <MessageInput
          ref={input}
          value={draft}
          onChangeText={setDraft}
          onSend={send}
          placeholder="说点什么"
          covering={covering && !lit}
          // 页面还在切入时，Android 不理会 focus()，键盘弹不出来
          autoFocus={startReplying !== undefined}
          onFocus={() => {
            // 接着写上次没发出去的回复，或者一打开就在回复
            if (target !== undefined && !lit) reply(target);
          }}
          onBlur={() => {
            setLit(undefined);
            if (draft.trim() === "") setTarget(undefined);
            // 拼音没选词就点了发送，收起键盘时系统会把拼音填回来，再清一次
            if (clearing.current) setDraft("");
            clearing.current = false;
          }}
        />
      </View>
      {report && (
        <ReportSheet
          visible={reporting}
          value={report}
          onChange={setReport}
          onClose={() => setReporting(false)}
          onSubmit={async () => {
            // 假装提交了一会儿
            await new Promise((done) => setTimeout(done, 800));
            setReporting(false);
            if (report.block)
              onChange((now) => ({ ...now, blocked: [...now.blocked, report.name] }));
            toast.success(report.block ? "已举报并屏蔽" : "已举报，结果会通知你");
          }}
        />
      )}
    </View>
  );
}

/** 别人眼里的样子：自己说过的话都署上这个名字，不再跟着昵称变，点过的赞只留在数字里。换账号和没登录时用 */
export function signThread(thread: Thread, name: string): Thread {
  const sign = (comment: Comment) => ({ ...named(comment, name), liked: false });
  return { ...thread, comments: thread.comments.map(sign), mine: thread.mine.map(sign) };
}

/** 自己说的话，名字写成现在的昵称 */
function named<Item extends Pick<Comment, "name" | "replies">>(item: Item, me: string): Item {
  const rename = (name: string) => (name === ME ? me : name);
  return {
    ...item,
    name: rename(item.name),
    replies: item.replies.map((reply) => ({ ...reply, name: rename(reply.name) })),
  };
}

/** 页面变暗，只留下被回复的那条，知道在回谁。点暗的地方收起键盘 */
function ReplyingTo({
  comment,
  me,
  y,
  progress,
  onHeight,
}: {
  /** 收起时已经没有了，沿用最后一次的 */
  comment?: Comment;
  me: string;
  y: SharedValue<number>;
  progress: SharedValue<number>;
  onHeight: (height: number) => void;
}) {
  const sides = useSides(16);
  const [content, setContent] = useState(comment);
  if (comment && content !== comment) setContent(comment);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const place = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { zIndex: 20 }, fade]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="收起键盘"
        onPress={() => Keyboard.dismiss()}
        className="flex-1 bg-ui-bg-overlay"
      />
      {content && (
        <Animated.View
          pointerEvents="none"
          onLayout={({ nativeEvent }) => onHeight(nativeEvent.layout.height)}
          style={[
            { position: "absolute", top: 0, left: sides.paddingLeft, right: sides.paddingRight },
            place,
          ]}
        >
          <View className="rounded-ui-2xl bg-ui-bg-surface shadow-ui-sm">
            <CommentItem {...named(content, me)} replies={undefined} onReply={() => {}} />
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
}
