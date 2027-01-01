import { View } from "react-native";
import { DescriptionItem, DescriptionList } from "@ui/mobile-soft/description-list";
import { Environment } from "@ui/mobile-soft/environment";
import { CopyIcon } from "@ui/mobile-soft/icons";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../section";

export function DescriptionListDemo() {
  return (
    <Section title="描述列表">
      <DescriptionList>
        <DescriptionItem label="姓名" value="张三" />
        <DescriptionItem label="手机号" value="138 0000 0000" />
        <DescriptionItem
          label="编号"
          value="2026 1224 0086"
          icon={CopyIcon}
          onPress={() => toast.text("已复制")}
        />
        <DescriptionItem
          label="集合地点"
          value="滨江公园东门，停车场旁边的遮雨棚下面"
          onPress={() => toast.text("查看地点")}
        />
      </DescriptionList>
      <DescriptionList>
        <DescriptionItem label="提交时间" value="12月24日 09:41" />
        <DescriptionItem
          layout="stacked"
          label="备注"
          value="孩子第一次参加，想安排在队伍前面。如果下雨改期，请提前一天电话通知。"
        />
        <DescriptionItem
          layout="stacked"
          label="地址"
          value="较长的内容放在名称下面，左对齐，读起来更连贯。"
          icon={CopyIcon}
          onPress={() => toast.text("已复制")}
        />
      </DescriptionList>
      <Text className="text-soft-xs text-soft-text-secondary">
        某一行的字样用 classNames 改：最后一行放大加粗；要留意的一项用橙色
      </Text>
      <DescriptionList>
        <DescriptionItem label="场地费" value="¥180.00" />
        <DescriptionItem label="材料费" value="¥36.00" />
        <DescriptionItem
          label="合计"
          value="¥216.00"
          classNames={{
            box: "items-center",
            label: "font-soft-semibold text-soft-text-primary",
            value: "text-soft-xl font-soft-bold",
          }}
        />
      </DescriptionList>
      <DescriptionList>
        <DescriptionItem label="联系人" value="李四" />
        <DescriptionItem
          label="材料"
          value="还缺一张照片"
          classNames={{ value: "text-soft-warning-text" }}
        />
        <DescriptionItem label="状态" value={<Tag tone="success" label="内容也可以放别的" />} />
      </DescriptionList>
      <Text className="text-soft-xs text-soft-text-secondary">
        放进弹层、卡片这些白色的容器里，自己去掉底色和影子
      </Text>
      <View className="rounded-soft-3xl bg-soft-bg-raised px-4">
        <Environment surface="surface">
          <DescriptionList>
            <DescriptionItem label="名称" value="内容文字" />
            <DescriptionItem
              label="名称"
              value="内容靠右，最多两行；再长就自动改成上下排，内容不会被省略。这里故意写得很长，用来看有没有改过来，屏幕宽一些也放不下"
            />
          </DescriptionList>
        </Environment>
      </View>
    </Section>
  );
}
