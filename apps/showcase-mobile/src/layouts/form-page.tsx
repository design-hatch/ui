import {
  type ComponentRef,
  createContext,
  type ReactNode,
  use,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { Keyboard, type LayoutRectangle, ScrollView, View } from "react-native";
import { Banner } from "@/components/ui/banner";
import { BottomBar } from "@/components/ui/bottom-bar";
import { DURATION } from "@/components/ui/motion";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import { type SubmitResult, type Upload, useSubmit } from "./use-submit";

/** 正在填的那一项，下边离操作栏这么远 */
const GAP = 24;

/** 有没传上去的，要先重试或删掉。怎么处理由上传组件自己写在下面，这里只算一处错误 */
export const uploadError = (uploads: readonly Upload[]) =>
  uploads.some(({ state }) => state === "error") ? "有没传上去的" : undefined;

const Form = createContext<{
  /** 正在提交，不能再改 */
  locked: boolean;
  place: (name: string, box: LayoutRectangle) => void;
  focus: (name: string) => void;
  blur: (name: string) => void;
}>({ locked: false, place: () => {}, focus: () => {}, blur: () => {} });

export type FormPageProps<Name extends string> = {
  title: string;
  /** 按钮上的动作，例如“发布” */
  action: string;
  /** 哪几项没填好，名字和 FormField 的 name 一致 */
  errors: Partial<Record<Name, string>>;
  /** 页面上的图片和文件。没传完就点提交，会等传完再提交 */
  uploads?: readonly Upload[];
  /** 打开时就已经检查过，错误都显示出来 */
  startChecked?: boolean;
  /** 两项之间隔开 24，一项里有好几部分时用。默认 16 */
  loose?: boolean;
  onBack: () => void;
  onSubmit: () => SubmitResult;
  /** 直接放一个个 FormField。参数是现在要显示的错误：点过提交才有，改对一处，那一处就没有了 */
  children: (shown: Partial<Record<Name, string>>) => ReactNode;
};

/**
 * 设计稿“表单”的骨架：内容滚动，提交按钮固定在底部，一直可以点，点了再说哪里没填好。
 * 键盘弹出时，正在填的那一项停在按钮上方；检查出错时，顶部写明还有几处，滚到第一处
 */
export function FormPage<Name extends string>({
  title,
  action,
  errors,
  uploads,
  startChecked = false,
  loose = false,
  onBack,
  onSubmit,
  children,
}: FormPageProps<Name>) {
  const [checked, setChecked] = useState(startChecked);
  const wrong = (Object.keys(errors) as Name[]).filter((name) => errors[name] !== undefined);

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const boxes = useRef(new Map<string, LayoutRectangle>());
  const focused = useRef<string>(undefined);
  const size = useRef({ offset: 0, viewport: 0, content: 0 });
  const { scrolled, onScroll } = useScrolled();
  const sides = useSides(16);
  // 下面还有内容，操作栏才有上边缘的影子
  const [covering, setCovering] = useState(false);
  const measure = (next: Partial<typeof size.current>) => {
    Object.assign(size.current, next);
    const { offset, viewport, content } = size.current;
    setCovering(content - offset > viewport + 1);
  };

  /** 正在填的那一项整个露出来，已经看得到就不动 */
  const reveal = () => {
    const box = boxes.current.get(focused.current ?? "");
    if (!box) return;
    const { offset, viewport } = size.current;
    const y = Math.min(
      Math.max(offset, box.y + box.height + GAP - viewport),
      Math.max(0, box.y - 8),
    );
    if (y !== offset) scroll.current?.scrollTo({ y });
  };

  // 每次没通过检查就加一。等横幅展开、键盘收起，位置定下来再滚
  const [rejected, setRejected] = useState(0);
  const seek = useEffectEvent(() => {
    const [first] = wrong
      .flatMap((name) => boxes.current.get(name) ?? [])
      .sort((a, b) => a.y - b.y);
    if (!first) return;
    // 第一处就在第一屏的话回到最上面，横幅也看得到
    const near = first.y + first.height <= size.current.viewport;
    scroll.current?.scrollTo({ y: near ? 0 : first.y - 8 });
  });
  useEffect(() => {
    if (rejected === 0) return;
    const timer = setTimeout(() => seek(), DURATION.slow);
    return () => clearTimeout(timer);
  }, [rejected]);

  const { status, failure, submit } = useSubmit({
    uploads,
    check: () => {
      setChecked(true);
      if (wrong.length > 0) setRejected((times) => times + 1);
      return wrong.length === 0;
    },
    onSubmit,
  });
  useEffect(() => {
    if (failure) scroll.current?.scrollTo({ y: 0 });
  }, [failure]);

  const note =
    failure ??
    (checked && wrong.length > 0 ? { title: `还有 ${wrong.length} 处需要修改` } : undefined);
  // 收起时沿用最后一次的字
  const [banner, setBanner] = useState(note);
  if (note && (note.title !== banner?.title || note.message !== banner.message)) setBanner(note);

  const labels = {
    idle: action,
    waiting: `传完后自动${action}`,
    loading: `正在${action}`,
    failed: "没成功，点这里重试",
  };

  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar
        title={title}
        onBack={onBack}
        backDisabled={status === "loading"}
        scrolled={scrolled}
      />
      <ScrollView
        ref={scroll}
        onScroll={(event) => {
          onScroll(event);
          measure({ offset: event.nativeEvent.contentOffset.y });
        }}
        onLayout={({ nativeEvent }) => {
          measure({ viewport: nativeEvent.layout.height });
          reveal();
        }}
        onContentSizeChange={(_width, content) => measure({ content })}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        // 键盘弹出时这一块是慢慢变矮的，iOS 会按还没变矮的高度截住，滚不到位
        scrollToOverflowEnabled
        contentContainerStyle={{
          gap: loose ? 24 : 16,
          ...sides,
          paddingTop: 8,
          paddingBottom: GAP,
        }}
      >
        {/* 收起时不占位置：把和下一项之间的间隔也收回来 */}
        <View className={loose ? "-mb-6" : "-mb-4"}>
          <Banner
            visible={note !== undefined}
            tone="error"
            title={banner?.title ?? ""}
            message={banner?.message}
            className="mb-4"
          />
        </View>
        <Form
          value={{
            locked: status === "loading",
            place: (name, box) => {
              boxes.current.set(name, box);
              // 多行文本越写越高，跟着往上滚
              if (focused.current === name) reveal();
            },
            focus: (name) => {
              focused.current = name;
              reveal();
            },
            blur: (name) => {
              if (focused.current === name) focused.current = undefined;
            },
          }}
        >
          {children(checked ? errors : {})}
        </Form>
      </ScrollView>
      <BottomBar
        covering={covering}
        primary={{
          label: labels[status],
          status: status === "waiting" ? "loading" : status,
          onPress: () => {
            Keyboard.dismiss();
            void submit();
          },
        }}
      />
    </View>
  );
}

/** 表单里的一项，直接放在 FormPage 里。记住它的位置，才知道往哪里滚 */
export function FormField({ name, children }: { name: string; children: ReactNode }) {
  const { locked, place, focus, blur } = use(Form);
  return (
    <View
      pointerEvents={locked ? "none" : "auto"}
      onLayout={({ nativeEvent }) => place(name, nativeEvent.layout)}
      // 里面哪个输入框得到、失去焦点，都会传到这里
      onFocus={() => focus(name)}
      onBlur={() => blur(name)}
    >
      {children}
    </View>
  );
}
