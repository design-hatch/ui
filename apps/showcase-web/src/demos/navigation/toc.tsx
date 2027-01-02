import { Accordion, AccordionItem } from "@ui/web/accordion";
import { Toc, type TocItem } from "@ui/web/toc";

const SECTIONS: (TocItem & { words: string })[] = [
  { id: "before", label: "开始之前", words: "需要先有一个账号，并且是所在团队的管理员。" },
  { id: "invite", label: "邀请成员", words: "把同事拉进团队，之后就能一起编辑、分配待办。" },
  {
    id: "invite-link",
    label: "用链接邀请",
    level: 3,
    words: "适合一次邀请很多人，比如把链接发到群里。对方点开链接并登录，就会出现在成员列表里。",
  },
  {
    id: "invite-mail",
    label: "用邮箱邀请",
    level: 3,
    words: "适合只邀请几个人。填上对方的邮箱，他们会收到一封邮件。",
  },
  { id: "权限", label: "设置权限", words: "每个人能看什么、能改什么，都可以单独设置。" },
  { id: "questions", label: "常见问题", words: "超出上限时，新成员会先排队，升级后自动加入。" },
];

export function TocDemo() {
  return (
    <div className="flex justify-between gap-15">
      <article className="flex max-w-180 min-w-0 flex-1 flex-col gap-5">
        {/* 窄屏放在正文开头，收进折叠面板 */}
        <Accordion className="ui-desktop:hidden">
          <AccordionItem value="toc" title="本页内容">
            <Toc sticky={false} items={SECTIONS} />
          </AccordionItem>
        </Accordion>
        {SECTIONS.map(({ id, label, level = 2, words }) => {
          const Title = level === 2 ? "h3" : "h4";
          return (
            <section key={id} className="flex flex-col gap-3">
              <Title
                id={id}
                className={level === 2 ? "text-ui-2xl font-ui-bold" : "text-ui-xl font-ui-semibold"}
              >
                {label}
              </Title>
              {[1, 2, 3].map((times) => (
                <p key={times} className="text-ui-lg leading-ui-relaxed">
                  {words.repeat(times)}
                </p>
              ))}
            </section>
          );
        })}
      </article>
      <Toc items={SECTIONS} className="w-55 shrink-0" />
    </div>
  );
}
