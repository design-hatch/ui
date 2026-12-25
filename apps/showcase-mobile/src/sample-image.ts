import type { ImageSourcePropType } from "react-native";

/** 示例里代替照片的小图：32×32 的渐变。写成 data URI，不联网也能显示 */
export const SAMPLE_IMAGE: ImageSourcePropType = {
  uri: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAr0lEQVR42rXVwQ3DMAhAUTDLdrGuCRWmNkS99l8iEqMnJRDQ1zuWhmksCVO/8TfQMPER53Xf+s6PZ77fnD5idfHF6vkGpJ4Bq88aEHoesXrVgNMzjdW1PhGnSxUZ03ebonq3KaPbqAGjnxpQej5k9aoBqJ8iU3rNIlI/+4DSR5tC+s8++LNudydT+tgHiG7dppDeSx/S5ywi9NoHpP7YB4C+pymqS/9oiH5GBadrfABRuwm2nYEfAAAAAABJRU5ErkJggg==",
};

/** 故意写坏的图片，用来看图片加载不了时的样子 */
export const BROKEN_IMAGE: ImageSourcePropType = { uri: "data:image/png;base64,AAAA" };
