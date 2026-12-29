import type { FlatListSection } from "@/components/ui/flat-list";
import type { Message } from "../layouts/messages";

export const MESSAGES: readonly Message[] = [
  { avatar: "张", name: "张三", text: "周末的安排我发在群里了", time: "10:24" },
  { avatar: "李", name: "李四", text: "文件已经收到，谢谢", time: "09:51" },
  { avatar: "王", name: "王五", text: "下周一上午可以吗？", time: "昨天" },
  { avatar: "赵", name: "赵六", text: "照片我晚点整理好给你", time: "昨天" },
  { avatar: "陈", name: "陈七", text: "好的，到时候见", time: "12月21日" },
  { avatar: "周", name: "周八", text: "新地址是南门旁边那栋", time: "12月20日" },
];

export const MESSAGE_GROUPS: readonly FlatListSection<Message>[] = [
  {
    title: "今天",
    data: [
      { avatar: "李", name: "李四", text: "照片我发到共享相册了", time: "10:24" },
      { avatar: "王", name: "王五", text: "好的，周六见", time: "09:12" },
    ],
  },
  {
    title: "昨天",
    data: [
      { avatar: "妈", name: "妈妈", text: "降温了，多穿点", time: "20:15" },
      { avatar: "读", name: "读书小组", text: "下周一起聊第三章", time: "18:40" },
      { avatar: "林", name: "小林", text: "谢谢你的推荐", time: "12:05" },
    ],
  },
  {
    title: "更早",
    data: [{ avatar: "赵", name: "赵六", text: "资料已经收到", time: "12月20日" }],
  },
];
