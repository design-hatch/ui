import { Copy, Ellipsis, Reply } from "lucide-react";
import { type ReactNode, useState } from "react";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { MessageBubble } from "@/components/ui/message-bubble";
import { Row } from "../../row";

const BUBBLE_FILE = { name: "项目计划.pdf", size: "2.4 MB" };
const BUBBLE_IMAGE = {
  alt: "一片渐变的颜色",
  src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><linearGradient id="a" x2="1"><stop stop-color="#cbd8e2"/><stop offset="1" stop-color="#dbe8ff"/></linearGradient><path fill="url(#a)" d="M0 0h200v120H0z"/></svg>')}`,
};
const BUBBLE_LONG =
  "最宽到聊天区的六成，再长就换行。没有空格的一长串也要断开：https://example.com/a/very/long/path/that/never/stops/and/keeps/going/until/it/wraps\n自己打的换行也留着。";

const BubbleActions = () => (
  <>
    <IconButton icon={Reply} label="回复" size="sm" />
    <IconButton icon={Copy} label="复制" size="sm" />
    <DropdownMenu trigger={<IconButton icon={Ellipsis} label="更多" size="sm" />}>
      <MenuItem>转发</MenuItem>
      <MenuItem danger>删除</MenuItem>
    </DropdownMenu>
  </>
);

const BubbleArea = ({ children }: { children: ReactNode }) => (
  <div className="flex w-150 flex-col gap-4">{children}</div>
);

/** 点图标重试：头一次还是失败，再试就发出去 */
function BubbleRetry() {
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<"failed" | "sending" | "sent">("failed");
  const retry = () => {
    setState("sending");
    setTimeout(() => {
      setState(tries === 0 ? "failed" : "sent");
      setTries(tries + 1);
    }, 1200);
  };
  return (
    <MessageBubble
      from="self"
      state={state}
      status={state === "sent" ? "刚刚" : undefined}
      onRetry={retry}
      actions={<BubbleActions />}
    >
      我可以，两点五十在街角见。
    </MessageBubble>
  );
}

export function MessageBubbleDemo() {
  const [opened, setOpened] = useState("还没打开");
  const actions = <BubbleActions />;
  const li = { from: "other", name: "李四", time: "14:28" } as const;
  return (
    <>
      <Row label="对方">
        <BubbleArea>
          <MessageBubble {...li} actions={actions}>
            会议记录整理好了，你看看有没有遗漏。
          </MessageBubble>
          <MessageBubble
            {...li}
            file={BUBBLE_FILE}
            onOpen={() => setOpened("项目计划.pdf")}
            actions={actions}
          />
          <MessageBubble
            {...li}
            image={BUBBLE_IMAGE}
            onOpen={() => setOpened("图片")}
            actions={actions}
          />
          <MessageBubble
            {...li}
            quote={{ name: "张三", text: "下午三点可以吗？", onOpen: () => setOpened("张三那条") }}
            actions={actions}
          >
            可以，我三点前把资料发你。
          </MessageBubble>
          <MessageBubble {...li} image={{ src: "/not-here.png", alt: "一张找不到的图" }} />
          <MessageBubble {...li} typing />
        </BubbleArea>
      </Row>
      <Row label="自己">
        <BubbleArea>
          <MessageBubble from="self" status="14:30 已读" actions={actions}>
            收到，我下午看完回复你。
          </MessageBubble>
          <MessageBubble from="self" state="sending">
            收到，我下午看完回复你。
          </MessageBubble>
          <MessageBubble from="self" state="failed" onRetry={() => {}}>
            收到，我下午看完回复你。
          </MessageBubble>
          <MessageBubble
            from="self"
            file={BUBBLE_FILE}
            status="14:30 已读"
            onOpen={() => setOpened("项目计划.pdf")}
            actions={actions}
          />
          <MessageBubble
            from="self"
            file={{ ...BUBBLE_FILE, size: "1.1 / 2.4 MB" }}
            state="sending"
          />
          <MessageBubble from="self" file={BUBBLE_FILE} state="failed" onRetry={() => {}} />
          <MessageBubble
            from="self"
            image={BUBBLE_IMAGE}
            status="14:30 已读"
            onOpen={() => setOpened("图片")}
            actions={actions}
          />
          <MessageBubble from="self" image={BUBBLE_IMAGE} state="sending" />
          <MessageBubble from="self" image={BUBBLE_IMAGE} state="failed" onRetry={() => {}} />
          <MessageBubble
            from="self"
            quote={{
              name: "李四",
              text: "会议记录整理好了，你看看有没有遗漏。",
              onOpen: () => setOpened("李四那条"),
            }}
            status="14:30 已读"
            actions={actions}
          >
            没有遗漏，直接发给大家吧。
          </MessageBubble>
          <MessageBubble from="self" status="14:31">
            链接也看得清：<a href="https://example.com">example.com</a>
          </MessageBubble>
        </BubbleArea>
      </Row>
      <Row label="连续发、很长">
        <BubbleArea>
          <div className="flex flex-col gap-1">
            <MessageBubble {...li} avatar={BUBBLE_IMAGE.src} actions={actions}>
              {BUBBLE_LONG}
            </MessageBubble>
            <MessageBubble {...li} following quote={{ name: "张三", text: BUBBLE_LONG }}>
              好
            </MessageBubble>
            <MessageBubble {...li} following actions={actions}>
              第二条不重复头像和名称。
            </MessageBubble>
            <MessageBubble
              {...li}
              following
              file={{ name: "一个名称特别长特别长特别长特别长特别长特别长特别长特别长的文件.md" }}
            />
          </div>
          <MessageBubble from="self" status="14:32 已读" actions={actions}>
            {BUBBLE_LONG}
          </MessageBubble>
        </BubbleArea>
      </Row>
      <Row label="走一遍">
        <BubbleArea>
          <BubbleRetry />
          <span className="text-ui-sm text-ui-text-secondary">刚才打开了：{opened}</span>
        </BubbleArea>
      </Row>
    </>
  );
}
