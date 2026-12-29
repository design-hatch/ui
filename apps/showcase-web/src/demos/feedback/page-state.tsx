import { Bookmark } from "lucide-react";
import type { ReactNode } from "react";
import { PageState } from "@/components/ui/page-state";
import notFound from "../../assets/illustrations/not-found.png";

const Item = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-4">
    <span className="text-ui-sm text-ui-text-secondary">{label}</span>
    {children}
  </div>
);

const HOME = { label: "回到首页", href: "#page-state" };
const nothing = () => {};

export function PageStateDemo() {
  return (
    <div className="grid gap-x-8 gap-y-14 ui-desktop:grid-cols-2">
      <Item label="空状态">
        <PageState
          level={3}
          type="empty"
          title="还没有收藏的文章"
          description="点文章标题旁的收藏，就会出现在这里。"
          primary={{ label: "去看文章", href: "#page-state" }}
        />
      </Item>
      <Item label="没有搜索结果">
        <PageState
          level={3}
          type="search"
          title="没有找到“智能排版”"
          description="换一个更短的词，或者从下面的分类里找。"
          primary={{ label: "清空搜索", onClick: nothing }}
        />
      </Item>
      <Item label="页面不存在">
        <PageState
          level={3}
          type="notfound"
          title="这个页面不存在"
          description="链接可能已经失效，或者地址输错了。"
          primary={HOME}
          secondary={{ label: "联系我们", href: "#page-state" }}
        />
      </Item>
      <Item label="服务出错">
        <PageState
          level={3}
          type="error"
          title="页面暂时打不开"
          description={
            <>
              问题出在我们这边，请过几分钟再试。
              <br />
              错误编号 500
            </>
          }
          primary={{ label: "重新加载", onClick: nothing }}
          secondary={HOME}
        />
      </Item>
      <Item label="维护中">
        <PageState
          level={3}
          type="maintenance"
          title="正在维护，1:00 恢复"
          description="暂时不能访问，已保存的内容不受影响。"
          primary={{ label: "查看进度", href: "#page-state" }}
        />
      </Item>
      <Item label="没有网络">
        <PageState
          level={3}
          type="offline"
          title="没有连上网络"
          description="请检查网络连接，恢复后会自动重新加载。"
          primary={{ label: "重新加载", onClick: nothing, loading: true }}
        />
      </Item>
      <Item label="没有权限">
        <PageState
          level={3}
          type="denied"
          title="没有查看权限"
          description="页面只对受邀的人开放，请联系分享的人。"
          primary={{ label: "换个账号登录", href: "#page-state" }}
          secondary={HOME}
        />
      </Item>
      <Item label="提交成功">
        <PageState
          level={3}
          type="success"
          title="已收到你的预约"
          description="我们会在一个工作日内打电话联系你。"
          primary={HOME}
          secondary={{ label: "查看详情", href: "#page-state" }}
        />
      </Item>
      <Item label="提交失败">
        <PageState
          level={3}
          type="failed"
          title="没有提交成功"
          description="填写的内容还在，请检查网络后再提交一次。"
          primary={{ label: "重新提交", onClick: nothing }}
          secondary={{ label: "返回修改", onClick: nothing }}
        />
      </Item>
      <Item label="活动已结束">
        <PageState
          level={3}
          type="ended"
          title="活动已经结束了"
          description="感谢关注，下一次活动会在这里公布。"
          primary={{ label: "看看其他活动", href: "#page-state" }}
        />
      </Item>
      <Item label="换成项目的插画">
        <PageState
          level={3}
          type="notfound"
          illustration={<img src={notFound} alt="" />}
          title="这个页面不存在"
          description="链接可能已经失效，或者地址输错了。"
          primary={HOME}
          secondary={{ label: "联系我们", href: "#page-state" }}
        />
      </Item>
      <Item label="换图标，没有按钮">
        <PageState
          level={3}
          type="empty"
          icon={<Bookmark />}
          title="还没有书签"
          description="读到想留着的地方，点右上角的书签。"
        />
      </Item>
    </div>
  );
}
