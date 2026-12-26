import { Link } from "@/components/ui/link";
import type { LegalData } from "../../layouts/legal";

// 隐私政策和服务条款，照抄设计稿 web-layouts.pen
const EFFECTIVE = { date: "2026年12月1日", dateTime: "2026-12-01" };
const PREVIOUS = { date: "2025年6月1日", dateTime: "2025-06-01" };

export const PRIVACY: LegalData = {
  title: "隐私政策",
  effective: EFFECTIVE,
  previous: { ...PREVIOUS, href: "/privacy/2025-06-01" },
  summary: "只收集提供服务需要的信息，不出售给任何人。你可以随时导出或删除自己的数据。",
  toc: [
    { id: "collect", label: "我们收集什么" },
    { id: "use", label: "怎么使用" },
    { id: "share", label: "和谁共享" },
    { id: "keep", label: "保存多久" },
    { id: "rights", label: "你可以做什么" },
    { id: "contact", label: "怎么联系我们" },
  ],
  body: (
    <>
      <h2 id="collect">我们收集什么</h2>
      <p>只在你使用对应功能时收集，不用就不收集。</p>
      <ul>
        <li>注册时填写的姓名和邮箱。</li>
        <li>你写下的文档、评论和上传的文件。</li>
        <li>设备型号、系统版本和出错记录，用来排查问题。</li>
      </ul>
      <h2 id="use">怎么使用</h2>
      <p>用来提供服务、保证账号安全和改进产品。不会用你的文档内容做广告推荐。</p>
      <h2 id="share">和谁共享</h2>
      <p>只有在你同意、法律要求，或者需要合作方协助提供服务时才会共享，并且只给必要的部分。</p>
      <h2 id="keep">保存多久</h2>
      <p>账号使用期间一直保存。删除账号后 30 天内清除，备份里的内容 90 天内清除。</p>
      <h2 id="rights">你可以做什么</h2>
      <p>在账号设置里可以查看、更正、导出和删除自己的信息，也可以撤回已经给过的同意。</p>
      <h2 id="contact">怎么联系我们</h2>
      <p>
        写信到 <Link href="mailto:privacy@example.com">privacy@example.com</Link>，我们会在 15
        个工作日内回复。
      </p>
    </>
  ),
};

export const TERMS: LegalData = {
  title: "服务条款",
  effective: EFFECTIVE,
  previous: { ...PREVIOUS, href: "/terms/2025-06-01" },
  summary: "你写的内容归你所有。付费可以随时取消，不能用来做违法的事。",
  toc: [
    { id: "account", label: "账号" },
    { id: "content", label: "你的内容" },
    { id: "limits", label: "不能做的事" },
    { id: "refund", label: "付费和退款" },
    { id: "outage", label: "服务中断" },
    { id: "disputes", label: "争议处理" },
  ],
  body: (
    <>
      <h2 id="account">账号</h2>
      <p>一个账号只给一个人使用。请保管好密码，发现异常及时告诉我们。</p>
      <h2 id="content">你的内容</h2>
      <p>你写下和上传的内容归你所有。我们只在提供服务需要时存储和处理。</p>
      <h2 id="limits">不能做的事</h2>
      <p>使用服务时，请不要：</p>
      <ul>
        <li>发布违法或侵犯他人权利的内容。</li>
        <li>尝试进入不属于你的账号或数据。</li>
        <li>用程序大量访问，影响其他人使用。</li>
      </ul>
      <h2 id="refund">付费和退款</h2>
      <p>
        按所选周期自动续费，到期前 3 天会发邮件提醒。取消后可以用到当期结束，首次付费 7
        天内可以全额退款。
      </p>
      <h2 id="outage">服务中断</h2>
      <p>计划内的维护会提前 3 天通知。因为我们的原因中断超过 4 小时，按时长顺延服务。</p>
      <h2 id="disputes">争议处理</h2>
      <p>先协商解决。协商不成的，提交服务提供方所在地的法院处理。</p>
    </>
  ),
};
