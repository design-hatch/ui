const WINDOWS_ONLY = /[\\/:*?"<>|\u0000-\u001f]/;

// 改名时哪一段能改、什么名称不能用。不依赖界面，测试直接加载这个文件

export type NameParts = {
  stem: string;
  /** 带点，例如 .md。没有后缀时是空的 */
  extension: string;
};

/** 看起来像后缀：短，只有字母和数字，至少有一个字母。“第 1.5 节的内容”“发布说明 2.0”里的点不是 */
const EXTENSION = /^\.(?=.*[a-z])[a-z0-9_-]{1,12}$/i;

/**
 * 改名时只改前半段。点开头的（.gitignore）、不带后缀的，整个都是名称。
 * whole 是文件夹、会话标题这类没有后缀的，里面的点也是名称
 */
export function splitName(name: string, whole = false): NameParts {
  const dot = name.lastIndexOf(".");
  return whole || dot <= 0 || !EXTENSION.test(name.slice(dot))
    ? { stem: name, extension: "" }
    : { stem: name.slice(0, dot), extension: name.slice(dot) };
}

const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/**
 * 这个名称能不能用，不能时是写给用户看的原因。重名要看文件夹里别的文件，由页面查。
 * plain 是不会存成文件的，例如会话标题，不是空的就行
 */
export function nameProblem(
  name: string,
  platform: "mac" | "windows",
  plain = false,
): string | undefined {
  if (name.trim() === "") return "名称不能是空的";
  if (plain) return undefined;
  if (name === "." || name === "..") return "名称不能只有点";
  if (platform === "mac") return /[/:]/.test(name) ? "名称里不能有 / 和 :" : undefined;
  if (WINDOWS_ONLY.test(name)) return '名称里不能有 \\ / : * ? " < > |';
  if (RESERVED.test(name)) return "这个名称由 Windows 保留，请换一个";
  return /[. ]$/.test(name) ? "名称不能以点或空格结尾" : undefined;
}
