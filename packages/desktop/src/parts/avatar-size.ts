import { createContext } from "react";

/** 头像放在头像组里时，没写大小的用它 */
export const AvatarSize = createContext<"sm" | null>(null);
