import { useState } from "react";
import { Banner } from "@ui/web/banner";
import { Button } from "@ui/web/button";
import { Dialog, DialogClose, type DialogProps, DialogSubmit } from "@ui/web/dialog";
import { TextField } from "@ui/web/text-field";
import { toast } from "@ui/web/toast";
import { Row } from "../../row";

const wait = () => new Promise<void>((done) => setTimeout(done, 2000));

/** 一个按钮带一个对话框 */
function Sample({
  label,
  ...dialog
}: { label: string } & Omit<DialogProps, "open" | "onOpenChange">) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog {...dialog} open={open} onOpenChange={setOpen} />
    </>
  );
}

/** 填写类：输入框只写 name，提交时从 data 里取。没填对、没提交成功都返回 false，原因写在对话框里 */
function Booking({
  label,
  message,
  fails = false,
}: {
  label: string;
  message?: string;
  /** 演示没有提交成功 */
  fails?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [missing, setMissing] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setMissing(false);
          setFailed(false);
          setOpen(true);
        }}
      >
        {label}
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="预约演示"
        message={message}
        error={
          failed && (
            <Banner
              tone="error"
              title="没有提交成功"
              message="填的内容还在，请检查网络后再提交一次。"
            />
          )
        }
        onSubmit={async (data) => {
          setFailed(false);
          const empty = data.get("phone") === "";
          setMissing(empty);
          if (empty) return false;
          await wait();
          setFailed(fails);
          if (fails) return false;
          toast.success("已提交，我们会尽快联系你");
        }}
        actions={
          <>
            <DialogClose>取消</DialogClose>
            <DialogSubmit>提交预约</DialogSubmit>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <TextField label="姓名" name="name" autoComplete="name" placeholder="请输入姓名" />
          <TextField
            label="手机号"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="请输入手机号"
            error={missing && "请输入手机号"}
          />
        </div>
      </Dialog>
    </>
  );
}

export function DialogDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="三种类型">
        <Sample
          label="确认"
          title="离开这个页面？"
          message="填写的内容还没有提交，离开后不会保留。"
          actions={
            <>
              <DialogClose onClick={() => toast.text("已离开")}>离开</DialogClose>
              <DialogClose variant="primary">继续填写</DialogClose>
            </>
          }
        />
        <Sample
          label="危险操作"
          alert
          title="注销账号？"
          message="账号里的资料和记录会全部删除，不能恢复。"
          onSubmit={wait}
          actions={
            <>
              <DialogClose>取消</DialogClose>
              <DialogSubmit variant="danger">注销账号</DialogSubmit>
            </>
          }
        />
        <Booking label="填写" message="留下联系方式，我们会在一个工作日内联系你。" />
      </Row>
      <Row label="没有成功">
        <Booking label="留着让人再试" fails />
      </Row>
      <Row label="内容很长">
        <Sample
          label="要填的很多"
          title="申请试用"
          message="资料只用来开通试用，不会给别人。"
          onSubmit={wait}
          actions={
            <>
              <DialogClose>取消</DialogClose>
              <DialogSubmit>提交申请</DialogSubmit>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            {[
              "姓名",
              "手机号",
              "邮箱",
              "公司名称",
              "职位",
              "所在城市",
              "团队人数",
              "想先试什么",
            ].map((label) => (
              <TextField key={label} name={label} label={label} placeholder={`请输入${label}`} />
            ))}
          </div>
        </Sample>
        <Sample
          label="说明很长"
          title="继续使用需要同意新的服务条款"
          message={Array.from({ length: 14 }, (_, index) => (
            <p key={index} className="pb-3">
              第 {index + 1}{" "}
              条，这里是示例文字，用来看内容超过一屏时中间能不能滚动，按钮是不是一直看得到。
            </p>
          ))}
          actions={
            <>
              <DialogClose>暂不同意</DialogClose>
              <DialogClose variant="primary">同意并继续</DialogClose>
            </>
          }
        />
      </Row>
    </div>
  );
}
