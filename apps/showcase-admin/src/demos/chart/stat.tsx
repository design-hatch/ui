import { Card } from "@ui/admin/card";
import { Sparkline } from "@ui/admin/sparkline";
import { Stat } from "@ui/admin/stat";
import { Row } from "../../row";
import { MONTHS } from "../../samples/chart";

export function StatDemo() {
  return (
    <>
      <Row label="单独放">
        <Stat label="在线人数" value="428" unit="人" footer="更新于 14:30" className="w-69" />
        <Stat label="还没有数据" value="—" className="w-69" />
      </Row>
      <Row label="放进卡片">
        <Card className="w-69">
          <Stat
            label="本月访问量"
            value="9,860"
            unit="次"
            help="同一个人一天内多次打开，只算一次"
            trailing={<Sparkline points={MONTHS.map(({ web }) => web)} />}
            footer="比上月多 1,088 次"
          />
        </Card>
      </Row>
      <Row label="大一号的数字">
        <Stat
          label="成交金额"
          value="¥1,284,600"
          classNames={{ value: "text-ui-4xl" }}
          className="w-69"
        />
      </Row>
    </>
  );
}
