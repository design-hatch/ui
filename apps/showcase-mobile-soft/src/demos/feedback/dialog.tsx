import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { Dialog } from "@ui/mobile-soft/dialog";
import { TextField } from "@ui/mobile-soft/text-field";
import { wait } from "../../samples/fake-load";
import { Section } from "../../section";

type OpenDialog = "alert" | "confirm" | "danger" | "input" | "stacked" | "failed" | "custom" | null;

export function DialogDemo() {
  const [open, setOpen] = useState<OpenDialog>(null);
  const [name, setName] = useState("会议记录");
  const [retrying, setRetrying] = useState(false);
  const close = () => setOpen(null);
  const retry = async () => {
    setRetrying(true);
    await wait(1500);
    setRetrying(false);
  };
  return (
    <>
      <Section title="对话框">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="单个按钮" onPress={() => setOpen("alert")} />
          <Button variant="elevated" label="两个按钮" onPress={() => setOpen("confirm")} />
          <Button variant="elevated" label="危险操作" onPress={() => setOpen("danger")} />
          <Button variant="elevated" label="带输入" onPress={() => setOpen("input")} />
          <Button variant="elevated" label="上下排" onPress={() => setOpen("stacked")} />
          <Button variant="elevated" label="没成功" onPress={() => setOpen("failed")} />
          <Button variant="elevated" label="用类名定制" onPress={() => setOpen("custom")} />
        </View>
      </Section>

      <Dialog
        visible={open === "alert"}
        title="登录已过期"
        message="请重新登录后继续。"
        actions={<Button label="重新登录" onPress={close} />}
      />
      {/* 并排：次要的写前面。返回键要做什么自己传，不传就不响应 */}
      <Dialog
        visible={open === "confirm"}
        title="离开这个页面？"
        message="已填写的内容不会保存。"
        onRequestClose={close}
        actions={
          <>
            <Button variant="secondary" label="继续编辑" onPress={close} />
            <Button label="离开" onPress={close} />
          </>
        }
      />
      <Dialog
        visible={open === "danger"}
        title="删除 3 个文件？"
        message="删除后可在回收站保留 30 天。"
        onRequestClose={close}
        actions={
          <>
            <Button variant="secondary" label="取消" onPress={close} />
            <Button variant="danger-solid" label="删除" onPress={close} />
          </>
        }
      />
      {/* 面板是白的，里面的输入框自己换成凹陷底色，不用写 sunken */}
      <Dialog
        visible={open === "input"}
        title="重命名"
        onRequestClose={close}
        actions={
          <>
            <Button variant="secondary" label="取消" onPress={close} />
            <Button label="保存" onPress={close} disabled={name.trim() === ""} />
          </>
        }
      >
        <TextField label="名称" hideLabel value={name} onChangeText={setName} />
      </Dialog>
      <Dialog
        visible={open === "custom"}
        title="宽一些的对话框"
        message="宽度、圆角、对齐和留白都是传进来的。"
        onRequestClose={close}
        actions={
          <>
            <Button variant="secondary" label="取消" onPress={close} />
            <Button label="知道了" onPress={close} />
          </>
        }
        classNames={{
          panel: "max-w-96 rounded-soft-lg",
          title: "text-left",
          message: "text-left",
          content: "p-6",
          actions: "gap-2",
        }}
      />
      {/* 上下排：主要的写前面，次要的只有文字 */}
      <Dialog
        visible={open === "stacked"}
        stacked
        title="允许访问位置？"
        message="用于显示附近的内容，可在设置里关闭。"
        onRequestClose={close}
        actions={
          <>
            <Button label="允许使用时访问" onPress={close} />
            <Button variant="ghost" label="暂不允许" onPress={close} />
          </>
        }
      />
      <Dialog
        visible={open === "failed"}
        title="删除 3 个文件？"
        message="删除后可在回收站保留 30 天。"
        error={retrying ? undefined : "没有删除成功，请检查网络后重试"}
        // 正在删除时不让返回键关掉
        onRequestClose={retrying ? undefined : close}
        actions={
          <>
            <Button variant="secondary" label="取消" onPress={close} disabled={retrying} />
            <Button
              variant="danger-solid"
              label={retrying ? "正在删除" : "删除"}
              onPress={retry}
              status={retrying ? "loading" : "idle"}
            />
          </>
        }
      />
    </>
  );
}
