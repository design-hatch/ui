import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { WechatLogo } from "@ui/mobile-soft/social-logo";
import { Section } from "../../../section";

export function SocialLogoDemo() {
  return (
    <Section title="第三方标志">
      <ListGroup title="第三方账号" divider="inset-icon">
        <ListItem icon={WechatLogo} title="微信" value="已绑定" onPress={() => {}} />
      </ListGroup>
    </Section>
  );
}
