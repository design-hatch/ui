import { PrevNext } from "../../components/prev-next";

const PREV = { title: "安装和登录", href: "#prev-next" };
const NEXT = { title: "设置成员权限", href: "#prev-next" };

export function PrevNextDemo() {
  return (
    <div className="flex max-w-190 flex-col gap-8">
      <PrevNext prev={PREV} next={NEXT} />
      <PrevNext next={NEXT} />
      <PrevNext prev={PREV} />
      <PrevNext
        prev={{
          title: "把每周例会缩短到 20 分钟的三个做法，以及为什么要先写结论",
          href: "#prev-next",
        }}
        next={NEXT}
      />
    </div>
  );
}
