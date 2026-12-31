import { type ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Button } from "../basic/button";
import { FieldNote } from "../parts/field";
import { UploadIcon } from "../common/icons";
import { cx } from "../common/lib";
import { DURATION, EASING } from "../common/motion";
import { Text } from "../common/text";
import { UploadFileItem, type UploadFileItemProps } from "../parts/upload-file-item";

export type { UploadState } from "../parts/upload-file-item";

export type UploadFile = Pick<
  UploadFileItemProps,
  "name" | "size" | "state" | "progress" | "reason" | "note" | "icon"
> & { id: string };

export type FileUploadProps = {
  /** 例如“附件” */
  label: string;
  /** 选好的文件和各自的进度，由使用方更新 */
  files: readonly UploadFile[];
  /** 最多几个文件 */
  max: number;
  /** 写明支持的格式和大小。有文件失败时自动换成提醒 */
  helper?: string;
  /** 别的错误，例如“至少上传一个文件” */
  error?: string;
  /** 点“选择文件”。打开系统的文件选择由使用方负责 */
  onAdd: () => void;
  onRetry: (file: UploadFile) => void;
  /** 取消还没传完的，或者删除传好的、失败的 */
  onRemove: (file: UploadFile) => void;
  /** 只用来排布，例如 mt-4 */
  className?: string;
  testID?: string;
};

/** 把刚删掉的文件留在原来的位置，等它收起来再拿走 */
function keepRemoved(rows: readonly UploadFile[], files: readonly UploadFile[]): UploadFile[] {
  const next = [...files];
  rows.forEach((row, index) => {
    if (next.some(({ id }) => id === row.id)) return;
    const before = rows[index - 1];
    next.splice(before ? next.findIndex(({ id }) => id === before.id) + 1 : 0, 0, row);
  });
  return next;
}

/** 文件上传 FileUpload：选好就开始传，每个文件各自显示进度，可以单独取消和重试 */
export function FileUpload({
  label,
  files,
  max,
  helper,
  error,
  onAdd,
  onRetry,
  onRemove,
  className,
  testID,
}: FileUploadProps) {
  const [latest, setLatest] = useState(files);
  const [rows, setRows] = useState(files);
  if (latest !== files) {
    setLatest(files);
    setRows(keepRemoved(rows, files));
  }

  const failed = files.filter(({ state }) => state === "error").length;
  const full = files.length >= max;

  return (
    <View className={className} testID={testID}>
      <Text className="mb-2 text-soft-md font-soft-medium text-soft-text-primary">{label}</Text>
      <View className={cx(files.length > 0 && "pb-1")}>
        {rows.map((file) => (
          <Row
            key={file.id}
            removed={!files.includes(file)}
            onGone={() => setRows((all) => all.filter(({ id }) => id !== file.id))}
          >
            <UploadFileItem
              name={file.name}
              size={file.size}
              state={file.state}
              progress={file.progress}
              reason={file.reason}
              icon={file.icon}
              onRetry={() => onRetry(file)}
              onRemove={() => onRemove(file)}
            />
          </Row>
        ))}
      </View>
      <Button
        variant="elevated"
        icon={UploadIcon}
        label={full ? `最多 ${max} 个文件` : files.length > 0 ? "继续添加" : "选择文件"}
        disabled={full}
        onPress={onAdd}
      />
      <View className="mt-2 flex-row gap-2">
        <FieldNote
          helper={helper}
          error={error ?? (failed > 0 ? `${failed} 个文件上传失败，重试或删除后再提交` : undefined)}
          className="flex-1"
        />
        <Text
          accessibilityLabel={`已添加 ${files.length} 个，最多 ${max} 个`}
          className="ml-auto text-soft-sm text-soft-text-secondary"
        >
          {files.length}/{max}
        </Text>
      </View>
    </View>
  );
}

/** 一行文件。删掉时淡出，下面的内容补上来 */
function Row({
  removed,
  onGone,
  children,
}: {
  removed: boolean;
  onGone: () => void;
  children: ReactNode;
}) {
  /** 从 1 到 0 */
  const left = useSharedValue(1);
  const height = useSharedValue(0);
  useEffect(() => {
    if (!removed) {
      left.set(1);
      return;
    }
    left.set(
      withTiming(0, { duration: DURATION.normal, easing: EASING.exit }, (finished) => {
        if (finished) scheduleOnRN(onGone);
      }),
    );
    // onGone 每次渲染都是新的，写进来会让动画从头开始
  }, [removed, left]);
  const collapse = useAnimatedStyle(() => {
    const still = left.get() === 1;
    return {
      opacity: left.get(),
      height: still ? "auto" : left.get() * height.get(),
      // 平时不裁，免得裁掉影子
      overflow: still ? "visible" : "hidden",
    };
  });

  return (
    <Animated.View pointerEvents={removed ? "none" : "auto"} style={collapse}>
      <View
        onLayout={(event) => {
          if (left.get() === 1) height.set(event.nativeEvent.layout.height);
        }}
        className="pb-2"
      >
        {children}
      </View>
    </Animated.View>
  );
}
