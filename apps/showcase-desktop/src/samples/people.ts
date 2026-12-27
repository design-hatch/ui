/** 登录的人。头像用姓名的第一个字，组件自己取 */
export const ME = { name: "张三", email: "name@example.com" } as const;

/** 示例里出现的人，自己排在最前面 */
export const PEOPLE = [ME.name, "李四", "王五", "赵六", "孙七", "周八"] as const;
