import { StatCard } from "../../components/stat-card";
import { Row } from "../../row";
import { EDGES, MONTHS } from "../../samples/chart";

const VISITS = MONTHS.map(({ web }) => web);

export function StatCardDemo() {
  return (
    <>
      <Row label="有迷你图">
        <StatCard
          label="本月访问量"
          value="9,860"
          unit="次"
          help="同一个人一天内多次打开，只算一次"
          trend={{ direction: "up", value: "12.4%" }}
          note="比上月"
          points={VISITS}
          className="w-69"
        />
        <StatCard
          label="待处理"
          value="36"
          unit="条"
          trend={{ direction: "flat", value: "持平" }}
          note="比昨天"
          points={[0, 0, 0, 0]}
          className="w-69"
        />
      </Row>
      <Row label="方向和好坏">
        <StatCard
          label="新增用户"
          value="1,284"
          trend={{ direction: "down", value: "3.1%" }}
          note="比上月"
          className="w-69"
        />
        <StatCard
          label="平均响应时间"
          value="182"
          unit="毫秒"
          trend={{ direction: "down", tone: "good", value: "8.6%" }}
          note="比上周"
          className="w-69"
        />
        <StatCard
          label="退款金额"
          value="¥3,260"
          trend={{ direction: "up", tone: "bad", value: "5.2%" }}
          note="比上月"
          className="w-69"
        />
      </Row>
      <Row label="没有对比">
        <StatCard label="在线人数" value="428" unit="人" note="更新于 14:30" className="w-69" />
        <StatCard label="还没有数据" value="—" className="w-69" />
      </Row>
      <Row label="加载中">
        <StatCard label="本月访问量" value="" loading className="w-69" />
      </Row>
      <Row label="数字很长">
        <StatCard
          label="全年累计成交金额和待结算金额合计"
          value="¥1,284,600,000"
          help="包括还没有结算的"
          trend={{ direction: "up", value: "12.4%" }}
          note="比去年同期"
          points={EDGES.gaps.map(({ web }) => web)}
          className="w-69"
        />
      </Row>
    </>
  );
}
