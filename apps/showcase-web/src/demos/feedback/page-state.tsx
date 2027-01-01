import {
  Bookmark,
  CalendarX,
  Inbox,
  Lock,
  MapPinOff,
  SearchX,
  ServerCrash,
  WifiOff,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@ui/web/button";
import { PageState } from "@ui/web/page-state";
import notFound from "../../assets/illustrations/not-found.png";

const Item = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-4">
    <span className="text-ui-sm text-ui-text-secondary">{label}</span>
    {children}
  </div>
);

const nothing = () => {};

export function PageStateDemo() {
  return (
    <div className="grid gap-x-8 gap-y-14 ui-desktop:grid-cols-2">
      <Item label="空状态">
        <PageState
          level={3}
          icon={<Inbox />}
          title="还没有收藏的文章"
          message="点文章标题旁的收藏，就会出现在这里。"
          actions={<Button href="#page-state">去看文章</Button>}
        />
      </Item>
      <Item label="没有搜索结果">
        <PageState
          level={3}
          icon={<SearchX />}
          title="没有找到“智能排版”"
          message="换一个更短的词，或者从下面的分类里找。"
          actions={<Button onClick={nothing}>清空搜索</Button>}
        />
      </Item>
      <Item label="页面不存在">
        <PageState
          level={3}
          icon={<MapPinOff />}
          title="这个页面不存在"
          message="链接可能已经失效，或者地址输错了。"
          actions={
            <>
              <Button href="#page-state">回到首页</Button>
              <Button variant="secondary" href="#page-state">
                联系我们
              </Button>
            </>
          }
        />
      </Item>
      <Item label="服务出错">
        <PageState
          level={3}
          tone="error"
          icon={<ServerCrash />}
          title="页面暂时打不开"
          message={
            <>
              问题出在我们这边，请过几分钟再试。
              <br />
              错误编号 500
            </>
          }
          actions={
            <>
              <Button onClick={nothing}>重新加载</Button>
              <Button variant="secondary" href="#page-state">
                回到首页
              </Button>
            </>
          }
        />
      </Item>
      <Item label="维护中">
        <PageState
          level={3}
          tone="warning"
          icon={<Wrench />}
          title="正在维护，1:00 恢复"
          message="暂时不能访问，已保存的内容不受影响。"
          actions={<Button href="#page-state">查看进度</Button>}
        />
      </Item>
      <Item label="没有网络">
        <PageState
          level={3}
          tone="neutral"
          icon={<WifiOff />}
          title="没有连上网络"
          message="请检查网络连接，恢复后会自动重新加载。"
          actions={
            <Button loading onClick={nothing}>
              重新加载
            </Button>
          }
        />
      </Item>
      <Item label="没有权限">
        <PageState
          level={3}
          tone="neutral"
          icon={<Lock />}
          title="没有查看权限"
          message="页面只对受邀的人开放，请联系分享的人。"
          actions={
            <>
              <Button href="#page-state">换个账号登录</Button>
              <Button variant="secondary" href="#page-state">
                回到首页
              </Button>
            </>
          }
        />
      </Item>
      <Item label="提交成功">
        <PageState
          level={3}
          tone="success"
          title="已收到你的预约"
          message="我们会在一个工作日内打电话联系你。"
          actions={
            <>
              <Button href="#page-state">回到首页</Button>
              <Button variant="secondary" href="#page-state">
                查看详情
              </Button>
            </>
          }
        />
      </Item>
      <Item label="提交失败">
        <PageState
          level={3}
          tone="error"
          title="没有提交成功"
          message="填写的内容还在，请检查网络后再提交一次。"
          actions={
            <>
              <Button onClick={nothing}>重新提交</Button>
              <Button variant="secondary" onClick={nothing}>
                返回修改
              </Button>
            </>
          }
        />
      </Item>
      <Item label="活动已结束">
        <PageState
          level={3}
          tone="neutral"
          icon={<CalendarX />}
          title="活动已经结束了"
          message="感谢关注，下一次活动会在这里公布。"
          actions={<Button href="#page-state">看看其他活动</Button>}
        />
      </Item>
      <Item label="换成项目的插画">
        <PageState
          level={3}
          illustration={<img src={notFound} alt="" />}
          title="这个页面不存在"
          message="链接可能已经失效，或者地址输错了。"
          actions={
            <>
              <Button href="#page-state">回到首页</Button>
              <Button variant="secondary" href="#page-state">
                联系我们
              </Button>
            </>
          }
        />
      </Item>
      <Item label="换图标，没有按钮">
        <PageState
          level={3}
          icon={<Bookmark />}
          title="还没有书签"
          message="读到想留着的地方，点右上角的书签。"
        />
      </Item>
    </div>
  );
}
