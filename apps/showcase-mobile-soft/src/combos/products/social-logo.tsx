import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { WechatLogo } from "../../components/social-logo";
import { Section } from "../../section";

export function SocialLogoDemo() {
  return (
    <Section title="第三方标志">
      <ListGroup title="第三方账号" divider={50}>
        <ListItem icon={WechatLogo} title="微信" value="已绑定" onPress={() => {}} />
      </ListGroup>
    </Section>
  );
}
