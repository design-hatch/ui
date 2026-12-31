import { useState } from "react";
import { ScrollView, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { BottomSheet } from "@ui/mobile-dense/bottom-sheet";
import { Button } from "@ui/mobile-dense/button";
import { Dialog } from "@ui/mobile-dense/dialog";
import { ListGroup, ListItem } from "@ui/mobile-dense/list";
import { Sheet, SheetHeader } from "@ui/mobile-dense/sheet";
import { Text } from "@ui/mobile-dense/text";
import { TextField } from "@ui/mobile-dense/text-field";
import { Section } from "../../../section";

const OPENERS = {
  basic: "只有内容",
  action: "带底部按钮",
  list: "只放列表",
  reset: "带重置",
  long: "内容很长",
  input: "带输入",
  choose: "必须选一个",
  ask: "关闭前先问",
  custom: "改过样子",
  shell: "用外壳拼",
} as const;
type OpenSheet = keyof typeof OPENERS | null;

const SORTS = ["综合排序", "距离最近", "最新发布"];

export function BottomSheetDemo() {
  const [open, setOpen] = useState<OpenSheet>(null);
  const [asking, setAsking] = useState(false);
  const [sort, setSort] = useState(SORTS[0]);
  const [name, setName] = useState("会议记录");
  const close = () => setOpen(null);
  return (
    <>
      <Section title="底部弹层">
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

      <BottomSheet visible={open === "basic"} onClose={close} title="弹层标题">
        <Text className="text-dense-md text-dense-text-secondary">
          放补充内容或少量选项，下拉、点遮罩或点关闭都能收起。
        </Text>
      </BottomSheet>
      <BottomSheet
        visible={open === "action"}
        onClose={close}
        title="确认信息"
        primary={{ label: "确定", onPress: close }}
        secondary={{ label: "取消", onPress: close }}
      >
        <Text className="text-dense-md text-dense-text-secondary">
          两个按钮按文字定宽，靠右排，主要的在最右边。
        </Text>
      </BottomSheet>
      <BottomSheet visible={open === "list"} onClose={close} title="排序" padded={false}>
        <ListGroup plain>
          {SORTS.map((item) => (
            <ListItem
              key={item}
              title={item}
              selected={item === sort}
              trailing={item === sort ? undefined : null}
              onPress={() => setSort(item)}
            />
          ))}
        </ListGroup>
      </BottomSheet>
      <BottomSheet
        visible={open === "reset"}
        onClose={close}
        title="筛选"
        action={{ label: "重置", onPress: () => setSort(SORTS[0]) }}
        primary={{ label: "查看 12 个结果", onPress: close }}
      >
        <Text className="text-dense-md text-dense-text-secondary">当前排序：{sort}</Text>
      </BottomSheet>
      <BottomSheet
        visible={open === "long"}
        onClose={close}
        title="内容很长"
        primary={{ label: "知道了", onPress: close }}
      >
        {Array.from({ length: 40 }, (_, index) => (
          <Text key={index} className="text-dense-md text-dense-text-primary">
            第 {index + 1} 条，超出的部分在里面滚动
          </Text>
        ))}
      </BottomSheet>
      <BottomSheet
        visible={open === "input"}
        onClose={close}
        title="重命名"
        primary={{ label: "保存", onPress: close, disabled: name.trim() === "" }}
      >
        <TextField label="名称" value={name} onChangeText={setName} />
      </BottomSheet>
      <BottomSheet
        visible={open === "choose"}
        title="必须选一个"
        primary={{ label: "同意并继续", onPress: close }}
        secondary={{ label: "不同意", onPress: close }}
      >
        <Text className="text-dense-md text-dense-text-secondary">
          没有关闭按钮，点遮罩、下拉都不会收起。
        </Text>
      </BottomSheet>
      <BottomSheet
        visible={open === "ask"}
        onClose={() => setAsking(true)}
        title="关闭前先问"
        primary={{ label: "保存", onPress: close }}
      >
        <Text className="text-dense-md text-dense-text-secondary">
          往下拖或点关闭，先在上面打开对话框；选“继续编辑”，弹层回到原位。
        </Text>
        {/* 写在弹层里面，两个系统上才都能叠在它上面 */}
        <Dialog
          visible={asking}
          title="放弃修改？"
          message="已填写的内容不会保存。"
          danger
          primary={{
            label: "放弃",
            onPress: () => {
              setAsking(false);
              close();
            },
          }}
          secondary={{ label: "继续编辑", onPress: () => setAsking(false) }}
        />
      </BottomSheet>
      <BottomSheet
        visible={open === "custom"}
        onClose={close}
        title="改过样子"
        primary={{ label: "知道了", onPress: close }}
        classNames={{
          panel: "rounded-t-3xl border-transparent bg-dense-bg-surface",
          header: "min-h-14 pl-6",
          title: "font-dense-bold text-dense-xl",
          content: "gap-2 p-6",
          actions: "justify-center",
        }}
      >
        <Text className="text-dense-md text-dense-text-secondary">
          圆角、标题、留白和按钮的位置用 classNames 改。
        </Text>
      </BottomSheet>
      <MemberSheet visible={open === "shell"} onClose={close} />
    </>
  );
}

const MEMBERS = Array.from({ length: 30 }, (_, index) => `成员 ${index + 1}`);

/** BottomSheet 的结构放不下时，用 Sheet、SheetHeader 自己拼：这里是搜索框固定在上面，下面的列表滚动 */
function MemberSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const members = MEMBERS.filter((member) => member.includes(query.trim()));
  return (
    <Sheet visible={visible} onClose={onClose} onClosed={() => setQuery("")} avoidKeyboard>
      {(pan) => (
        <>
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <SheetHeader title="选择成员">
                <Button variant="ghost" label="完成" onPress={onClose} />
              </SheetHeader>
            </View>
          </GestureDetector>
          <View className="px-4 py-3">
            <TextField label="搜索" value={query} onChangeText={setQuery} />
          </View>
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0, flexShrink: 1 }}
          >
            <ListGroup plain>
              {members.map((member) => (
                <ListItem key={member} title={member} onPress={onClose} />
              ))}
            </ListGroup>
          </ScrollView>
        </>
      )}
    </Sheet>
  );
}
