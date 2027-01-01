import { PersonCell } from "../../components/person-cell";
import { Row } from "../../row";

export const PersonCellDemo = () => (
  <Row label="只有姓名、带一行小字">
    <div className="text-ui-md text-ui-text-primary">
      <PersonCell name="张三" />
    </div>
    <div className="text-ui-md text-ui-text-primary">
      <PersonCell name="李四" description="lisi@example.com" />
    </div>
  </Row>
);
