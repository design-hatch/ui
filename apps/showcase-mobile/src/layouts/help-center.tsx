import { useState } from "react";
import { Keyboard, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import type { IconComponent } from "@/components/ui/lib";
import { ListGroup, ListItem } from "@/components/ui/list";
import { SearchField } from "@/components/ui/search-field";
import { SectionHeader } from "@/components/ui/section-header";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";

export type HelpQuestion = { question: string; answer: string };

export type HelpContact = {
  icon: IconComponent;
  /** 例如“在线客服” */
  title: string;
  /** 什么时候在、多久回复，例如“每天 9:00–21:00” */
  description: string;
  onPress: () => void;
};

export type HelpCenterPageProps = {
  /** 按被问的次数排，最常问的在前面 */
  questions: readonly HelpQuestion[];
  /** 找不到答案时去哪里问 */
  contacts: readonly HelpContact[];
  onBack: () => void;
};

/** 设计稿“客服_帮助中心”：先自己找答案，第一个默认展开；搜不到就只留下联系方式 */
export function HelpCenterPage({ questions, contacts, onBack }: HelpCenterPageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll } = useScrolled();
  const [text, setText] = useState("");
  const keyword = text.trim().toLowerCase();
  const found = questions.filter(({ question, answer }) =>
    `${question}${answer}`.toLowerCase().includes(keyword),
  );

  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar title="帮助中心" onBack={onBack} scrolled={scrolled} />
      <ScrollView
        onScroll={onScroll}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          gap: 24,
          ...sides,
          paddingTop: 8,
          paddingBottom: insets.bottom + 16,
        }}
      >
        <SearchField
          value={text}
          onChangeText={setText}
          placeholder="搜索问题"
          returnKeyType="search"
        />
        {found.length > 0 && (
          <View className="gap-3">
            <SectionHeader title="常见问题" />
            {/* 换了关键词就重新排，还是展开第一个 */}
            <Accordion key={keyword}>
              {found.map(({ question, answer }, index) => (
                <AccordionItem key={question} title={question} defaultExpanded={index === 0}>
                  {answer}
                </AccordionItem>
              ))}
            </Accordion>
          </View>
        )}
        <View className="gap-3">
          <SectionHeader title="没找到答案" />
          <ListGroup divider="inset-icon">
            {contacts.map((contact) => (
              <ListItem
                key={contact.title}
                {...contact}
                onPress={() => {
                  // 不先收起，返回时键盘又会弹出来
                  Keyboard.dismiss();
                  contact.onPress();
                }}
              />
            ))}
          </ListGroup>
        </View>
      </ScrollView>
    </View>
  );
}
