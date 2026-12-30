import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-dense/button";
import { Dialog } from "@ui/mobile-dense/dialog";
import { ListGroup, ListItem } from "@ui/mobile-dense/list";
import { Popup } from "@ui/mobile-dense/popup";
import { Text } from "@ui/mobile-dense/text";
import { TextField } from "@ui/mobile-dense/text-field";
import { wait } from "../../../samples/fake-load";
import { Section } from "../../../section";

const OPENERS = {
  alert: "单个按钮",
  confirm: "两个按钮",
  danger: "危险操作",
  input: "带输入",
  stacked: "上下排",
  fit: "按钮字太长",
  failed: "没成功",
  custom: "改过样子",
  shell: "用外壳拼",
} as const;
type OpenDialog = keyof typeof OPENERS | null;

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
          {Object.entries(OPENERS).map(([key, label]) => (
            <Button
              key={key}
              variant="secondary"
              label={label}
              onPress={() => setOpen(key as keyof typeof OPENERS)}
            />
          ))}
        </View>
      </Section>

      <Dialog
        visible={open === "alert"}
        title="登录已过期"
        message="请重新登录后继续。"
        primary={{ label: "重新登录", onPress: close }}
      />
      <Dialog
        visible={open === "confirm"}
        title="离开这个页面？"
        message="已填写的内容不会保存。"
        primary={{ label: "离开", onPress: close }}
        secondary={{ label: "继续编辑", onPress: close }}
      />
      <Dialog
        visible={open === "danger"}
        danger
        title="删除 3 个文件？"
        message="删除后可在回收站保留 30 天。"
        primary={{ label: "删除", onPress: close }}
        secondary={{ label: "取消", onPress: close }}
      />
      <Dialog
        visible={open === "input"}
        title="重命名"
        primary={{ label: "保存", onPress: close, disabled: name.trim() === "" }}
        secondary={{ label: "取消", onPress: close }}
      >
        <TextField label="名称" value={name} onChangeText={setName} />
      </Dialog>
      <Dialog
        visible={open === "stacked"}
        stacked
        title="允许访问位置？"
        message="用于显示附近的内容，可在设置里关闭。"
        primary={{ label: "允许使用时访问", onPress: close }}
        secondary={{ label: "暂不允许", onPress: close }}
      />
      <Dialog
        visible={open === "fit"}
        title="保存这次修改？"
        message="一行放不下两个按钮时，自己改成上下排。"
        primary={{ label: "保存并通知所有成员", onPress: close }}
        secondary={{ label: "只保存，先不通知", onPress: close }}
      />
      <Dialog
        visible={open === "failed"}
        danger
        title="删除 3 个文件？"
        message="删除后可在回收站保留 30 天。"
        error={retrying ? undefined : "没有删除成功，请检查网络后重试"}
        primary={{ label: retrying ? "正在删除" : "删除", onPress: retry, loading: retrying }}
        secondary={{ label: "取消", onPress: close }}
      />
      <Dialog
        visible={open === "custom"}
        title="报名成功"
        message="集合前一天会再提醒一次。"
        primary={{ label: "知道了", onPress: close }}
        classNames={{
          panel: "max-w-72 rounded-2xl border-transparent",
          title: "text-center text-dense-xl",
          message: "text-center",
          content: "gap-4 p-4",
          actions: "justify-center",
        }}
      />
      {/* Dialog 的结构放不下时，用 Popup 自己拼。点遮罩能不能关由传不传 onDismiss 决定 */}
      <Popup visible={open === "shell"} onDismiss={close}>
        <Text
          accessibilityRole="header"
          className="px-4 pb-2 pt-4 font-dense-semibold text-dense-lg text-dense-text-primary"
        >
          移动到
        </Text>
        <ListGroup plain>
          {["工作", "个人", "归档"].map((folder) => (
            <ListItem key={folder} title={folder} onPress={close} />
          ))}
        </ListGroup>
      </Popup>
    </>
  );
}
