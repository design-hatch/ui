import { type ConfigPlugin, withEntitlementsPlist } from "expo/config-plugins";

/**
 * 去掉“通过 Apple 登录”的权限。装了 expo-apple-authentication，Expo 就会自动加上它，
 * 但展示应用只摆按钮，不真的登录；留着它，装到真机时要去开发者账号里登记应用，否则签名失败
 */
const withAppleButtonOnly: ConfigPlugin = (config) =>
  withEntitlementsPlist(config, (mod) => {
    delete mod.modResults["com.apple.developer.applesignin"];
    return mod;
  });

export default withAppleButtonOnly;
