import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { Checkbox, CheckboxGroup } from "@ui/desktop/checkbox";
import { Link } from "@ui/desktop/link";
import { Row } from "../../row";

const CHECKBOX_CARD =
  "flex max-w-180 flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm";
const CHECKBOX_NOTICES = ["有人回复我", "文件传完了", "每周小结"];

export function CheckboxDemo() {
  const [picked, setPicked] = useState(["有人回复我"]);
  const [locked, setLocked] = useState(false);
  const [sent, setSent] = useState("");
  const all = picked.length === CHECKBOX_NOTICES.length;
  const notices = CHECKBOX_NOTICES.map((name) => (
    <Checkbox
      key={name}
      checked={picked.includes(name)}
      onCheckedChange={(on) =>
        setPicked(on ? [...picked, name] : picked.filter((other) => other !== name))
      }
    >
      {name}
    </Checkbox>
  ));
  return (
    <>
      <div className={CHECKBOX_CARD}>
        <Row label="未选">
          <Checkbox>选项文字</Checkbox>
          <Checkbox disabled>禁用</Checkbox>
          <Checkbox error>错误</Checkbox>
          <Checkbox aria-label="没有文字" />
        </Row>
        <Row label="已选">
          <Checkbox defaultChecked>选项文字</Checkbox>
          <Checkbox defaultChecked disabled>
            禁用
          </Checkbox>
          <Checkbox defaultChecked error>
            错误
          </Checkbox>
          <Checkbox defaultChecked aria-label="没有文字" />
        </Row>
        <Row label="部分选中">
          <Checkbox indeterminate>选项文字</Checkbox>
          <Checkbox indeterminate disabled>
            禁用
          </Checkbox>
          <Checkbox indeterminate error>
            错误
          </Checkbox>
          <Checkbox indeterminate aria-label="没有文字" />
        </Row>
        <Row label="带说明">
          <Checkbox defaultChecked description="不包含文件内容">
            把错误报告发给我们
          </Checkbox>
          <Checkbox error="请先同意，才能继续" description="同意后才能继续">
            我已阅读并同意
            <Link inline href="#checkbox">
              《服务条款》
            </Link>
          </Checkbox>
        </Row>
        <Row label="文字换颜色">
          <Checkbox defaultChecked>
            <span className="text-ui-text-tertiary">做完的一条变浅</span>
          </Checkbox>
        </Row>
        <Row label="全选">
          <Checkbox
            checked={all}
            indeterminate={picked.length > 0 && !all}
            onCheckedChange={(on) => setPicked(on ? CHECKBOX_NOTICES : [])}
          >
            全选
          </Checkbox>
          {notices}
        </Row>
      </div>
      <div className={`${CHECKBOX_CARD} sm:flex-row sm:gap-12`}>
        <CheckboxGroup
          label="通知内容"
          description="至少选一项"
          error={picked.length === 0 && "至少选一项"}
          required
        >
          {notices}
        </CheckboxGroup>
        <CheckboxGroup label="整组禁用" description="由管理员统一设置" disabled>
          <Checkbox defaultChecked>有人回复我</Checkbox>
          <Checkbox>每周小结</Checkbox>
        </CheckboxGroup>
      </div>
      <form
        className={CHECKBOX_CARD}
        onSubmit={(event) => {
          event.preventDefault();
          setSent([...new FormData(event.currentTarget)].map((pair) => pair.join("=")).join("，"));
        }}
        onReset={() => setSent("")}
      >
        <fieldset disabled={locked} className="flex flex-col gap-2">
          <Checkbox name="keep" defaultChecked>
            保持登录
          </Checkbox>
          <Checkbox name="news" value="weekly">
            很长的文字写到第二行时，方框和第一行对齐：每周一早上把上周新增的文件、评论和待办整理成一封邮件，发到登录时填写的邮箱，不想收了随时可以在偏好设置里关掉
          </Checkbox>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit">提交</Button>
          <Button type="reset" variant="secondary">
            重置
          </Button>
          <Button variant="ghost" onClick={() => setLocked(!locked)}>
            {locked ? "解除禁用" : "禁用整张表单"}
          </Button>
        </div>
        <output className="text-ui-xs text-ui-text-secondary">{sent}</output>
      </form>
    </>
  );
}
