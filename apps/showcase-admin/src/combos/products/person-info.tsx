import { Button } from "@ui/admin/button";
import { Popover } from "@ui/admin/popover";
import { toast } from "@ui/admin/toast";
import { PersonInfo } from "../../components/person-info";
import { Row } from "../../row";

const INFO = {
  name: "张三",
  department: "产品部 · 设计组",
  email: "zhangsan@example.com",
  phone: "138 0000 0000",
};

export function PersonInfoDemo() {
  return (
    <Row label="停在名字上打开">
      <Popover trigger={<Button variant="ghost">张三</Button>} openOnHover align="start">
        <PersonInfo
          {...INFO}
          actions={
            <>
              <Button variant="secondary" size="sm" onClick={() => toast.text("打开和张三的对话")}>
                发消息
              </Button>
              <Button variant="outline" size="sm">
                查看资料
              </Button>
            </>
          }
        />
      </Popover>
    </Row>
  );
}
