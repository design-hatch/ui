import { Mail } from "lucide-react";
import { useState } from "react";
import { TextField } from "@ui/admin/text-field";
import { Row } from "../../row";

export function TextFieldDemo() {
  const [text, setText] = useState("季度经营报表");
  return (
    <>
      <Row label="高度">
        <TextField aria-label="小" size="sm" placeholder="表格行内用" className="w-50" />
        <TextField aria-label="中" placeholder="请输入" className="w-50" />
        <TextField aria-label="大" size="lg" placeholder="登录页用" className="w-50" />
      </Row>
      <Row label="能清除">
        <TextField
          aria-label="名称"
          value={text}
          onValueChange={setText}
          onClear={() => setText("")}
          className="w-50"
        />
      </Row>
      <Row label="图标、前后缀">
        <TextField aria-label="邮箱" icon={Mail} placeholder="name@example.com" className="w-60" />
        <TextField
          aria-label="金额"
          leading="¥"
          trailing="元"
          placeholder="0.00"
          className="w-50"
        />
      </Row>
      <Row label="状态">
        <TextField aria-label="错误" error defaultValue="zhangsan@" className="w-50" />
        <TextField aria-label="禁用" disabled defaultValue="不能改" className="w-50" />
        <TextField aria-label="只读" readOnly defaultValue="A-1024" className="w-50" />
      </Row>
    </>
  );
}
