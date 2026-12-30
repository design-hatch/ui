import { useState } from "react";
import { View } from "react-native";
import { CommentItem, type CommentReply } from "@ui/mobile-soft/comment-item";
import { ContextMenu } from "@ui/mobile-soft/context-menu";
import { Divider } from "@ui/mobile-soft/divider";
import { CopyIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { toast } from "@ui/mobile-soft/toast";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

const REPLIES: CommentReply[] = [
  { id: "1", name: "张三", text: "好的，谢谢提醒！" },
  { id: "2", name: "李四", text: "我多带一顶，不用买。" },
  {
    id: "3",
    name: "名字特别长特别长的一个人",
    text: "回复写得很长的时候会换行，名字放不下就省略。",
  },
  { id: "4", name: "王五", text: "收到。" },
  { id: "5", name: "赵六", text: "周末见。" },
];

const MENU = [
  [{ label: "复制", icon: CopyIcon, onPress: () => toast.text("点了复制") }],
  [{ label: "删除", icon: TrashIcon, danger: true, onPress: () => toast.text("点了删除") }],
];

const SHORT = "江边那段有点晒，记得带帽子。";

/** 点心形切换点赞 */
function Sample({ replies, author }: { replies?: boolean; author?: boolean }) {
  const [liked, setLiked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return (
    <ContextMenu groups={MENU}>
      <CommentItem
        name="小林"
        author={author}
        text={author ? "集合点有遮阳棚，也有直饮水。" : SHORT}
        time="昨天 18:20"
        liked={liked}
        likes={liked ? 13 : 12}
        onLike={() => setLiked(!liked)}
        onReply={() => toast.text("回复小林")}
        replies={replies ? REPLIES : undefined}
        expanded={expanded}
        onExpand={() => setExpanded(true)}
      />
    </ContextMenu>
  );
}

export function CommentItemDemo() {
  const [failed, setFailed] = useState(true);
  return (
    <Section title="评论项">
      <View className="-mx-4 bg-soft-bg-surface">
        <Sample />
        <Divider inset="inset-media" />
        <Sample author replies />
        <Divider inset="inset-media" />
        <CommentItem
          name="名字特别长特别长特别长特别长特别长的一个人"
          author="发起人"
          avatar={SAMPLE_IMAGE}
          text="已经赞过。评论写得很长的时候会换行，不会省略，左边和名称对齐，右边一直到点赞下面。"
          time="3 天前"
          liked
          likes={1}
          onLike={() => {}}
          onReply={() => toast.text("回复")}
        />
        <Divider inset="inset-media" />
        {failed ? (
          <CommentItem name="小林" text={SHORT} state="failed" onResend={() => setFailed(false)} />
        ) : (
          <CommentItem name="小林" text={SHORT} time="刚刚" onLike={() => {}} onReply={() => {}} />
        )}
        <Divider inset="inset-media" />
        <CommentItem state="deleted" replies={REPLIES.slice(0, 1)} />
        <Divider inset="inset-media" />
        <CommentItem state="deleted" />
      </View>
    </Section>
  );
}
