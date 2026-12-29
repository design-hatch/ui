import { ContentCard } from "@/components/ui/content-card";
import { Image } from "@/components/ui/image";
import homeDesk from "../../assets/photos/home-desk.jpg";
import laptopCharts from "../../assets/photos/laptop-charts.jpg";
import portrait from "../../assets/photos/portrait-05.jpg";
import teamMeeting from "../../assets/photos/team-meeting.jpg";

const grid = "grid gap-4 ui-tablet:grid-cols-2 ui-tablet:gap-6 ui-desktop:grid-cols-3";

export function ContentCardDemo() {
  return (
    <div className="flex flex-col gap-4 ui-tablet:gap-6">
      <ContentCard
        variant="feature"
        href="#content-card"
        image={<img src={teamMeeting} alt="" />}
        tag="协作方法"
        title="把每周例会缩短到 20 分钟的三个做法"
        description="会前写清要决定的事，会上只讨论有分歧的部分，其余在文档里确认。"
        author="林晓"
        meta="12月18日 · 6 分钟"
      />
      <div className={grid}>
        <ContentCard
          href="#content-card"
          image={<img src={laptopCharts} alt="" />}
          tag="产品动态"
          title="文档可以导出为表格了"
          description="选好需要的列，几秒钟就能拿到文件，团队版和企业版可用。"
          author="周宁"
          meta="12月18日 · 2 分钟"
        />
        <ContentCard
          href="#content-card"
          image={<img src={homeDesk} alt="" />}
          tag="远程办公"
          title="不在一个城市，怎么一起写方案：标题很长时最多显示两行，再多就截断，读屏念的还是完整的"
          description="摘要也最多两行。先各写各的，再合并成一份，比一起对着同一块屏幕省力得多，后面这些字看不到。"
          author="陆远"
          avatar={portrait}
          meta="12月11日 · 5 分钟"
        />
        <ContentCard
          href="https://example.com/"
          external
          image={
            <Image ratio="fill">
              <img src="/没有这张图.jpg" alt="" />
            </Image>
          }
          title="没有摘要和分类，图片也没加载出来"
          meta="12月4日"
        />
      </div>
      <div className={grid}>
        <ContentCard
          variant="text"
          href="#content-card"
          tag="使用技巧"
          title="把每周例会缩短到 20 分钟"
          description="会前写清要决定的事，会上只讨论有分歧的部分，其余在文档里异步确认。"
          author="林晓"
          meta="12月18日 · 6 分钟"
        />
        <ContentCard variant="text" href="#content-card" title="只有标题" />
      </div>
    </div>
  );
}
