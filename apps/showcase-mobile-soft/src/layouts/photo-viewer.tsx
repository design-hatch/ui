import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionSheet } from "@ui/mobile-soft/action-sheet";
import { Button } from "@ui/mobile-soft/button";
import { Dialog } from "@ui/mobile-soft/dialog";
import { haptic } from "@ui/base-native/haptics";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { EllipsisIcon, HeartFilledIcon, HeartIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { move } from "@ui/mobile-soft/motion";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Spinner } from "@ui/mobile-soft/spinner";
import { Text } from "@ui/mobile-soft/text";
import { toast } from "@ui/mobile-soft/toast";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { DownloadIcon, MessageIcon, ScanTextIcon, Share2Icon } from "../sample-icons";
import { PhotoStage, type PhotoStageHandle, type PhotoStageProps } from "./photo-stage";

export type ViewerPhoto = {
  id: string;
  /** 列表里已经有的小图。不用另外加载原图时，直接给原图 */
  image: ImageSourcePropType;
  /** 原图的宽和高，用来按比例放到最大 */
  width: number;
  height: number;
  title: string;
  /** 谁在什么时候发的，例如“小林 · 12月20日 09:42” */
  credit: string;
  liked: boolean;
};

type Failure = { failure: string };
/** 没成功时返回原因，页面会写出来 */
type Done = Promise<Failure | void>;

export type PhotoViewerProps = {
  photos: readonly ViewerPhoto[];
  /** 打开时看第几张，从 0 开始 */
  startIndex: number;
  /**
   * 下载原图，下载多少就报多少，从 0 到 1。返回原图的地址，没成功时返回原因。
   * 不传就是 image 已经是原图
   */
  loadOriginal?: (
    photo: ViewerPhoto,
    onProgress: (ratio: number) => void,
  ) => Promise<{ image: ImageSourcePropType } | Failure>;
  /**
   * 状态栏该是什么样：light 是白字，hidden 是和指示条一起收起，page 是正在关闭、还给原来的页面。
   * 这几样由导航控制，所以交给外面
   */
  onStatusBarChange: (look: "light" | "hidden" | "page") => void;
  onLike: (photo: ViewerPhoto) => void;
  onComment: (photo: ViewerPhoto) => void;
  onShare: (photo: ViewerPhoto) => void;
  onReadText: (photo: ViewerPhoto) => void;
  onSave: (photo: ViewerPhoto) => Done;
  /** 成功后由外面从 photos 里去掉这一张 */
  onDelete: (photo: ViewerPhoto) => Done;
  /** 打开时就弹出更多操作，对照“更多操作”用 */
  startMore?: boolean;
} & Pick<PhotoStageProps<ViewerPhoto>, "from" | "measure" | "onClosed" | "startZoom" | "startDrop">;

/** 设计稿“媒体”：全屏看图的看图、只看画面、往下拖关闭、加载原图、更多操作。盖在页面最上面，关闭后由外面拿掉 */
export function PhotoViewer({
  photos,
  startIndex,
  loadOriginal,
  onStatusBarChange,
  onLike,
  onComment,
  onShare,
  onReadText,
  onSave,
  onDelete,
  startMore = false,
  from,
  measure,
  onClosed,
  startZoom,
  startDrop,
}: PhotoViewerProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const stage = useRef<PhotoStageHandle>(null);
  const [wanted, setWanted] = useState(startIndex);
  const index = Math.min(wanted, photos.length - 1);
  const photo = photos[index];
  const [bare, setBare] = useState(startZoom !== undefined);
  const [sheet, setSheet] = useState(startMore);
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { status, retry, renderPhoto } = usePictures(photo, loadOriginal);

  useEffect(() => onStatusBarChange(bare ? "hidden" : "light"), [bare, onStatusBarChange]);
  const bars = useSharedValue(bare ? 0 : 1);
  useEffect(() => bars.set(move(bare ? 0 : 1, "fast")), [bare, bars]);
  const around = useAnimatedStyle(() => ({ opacity: bars.get() }));

  // 删掉了最后一张
  const empty = photo === undefined;
  useEffect(() => {
    if (empty) onClosed();
  }, [empty, onClosed]);
  if (empty) return null;

  const save = async () => {
    const task = toast.loading("正在保存…");
    const result = await onSave(photo).catch(() => ({ failure: "没保存成功，请再试一次" }));
    if (result) task.error(result.failure);
    else task.success("已保存到相册");
  };
  const remove = async () => {
    setDeleting(true);
    const result = await onDelete(photo).catch(() => ({ failure: "没删除成功，请再试一次" }));
    setDeleting(false);
    setAsking(false);
    if (result) toast.error(result.failure);
    else toast.success("已删除");
  };

  return (
    <>
      <PhotoStage
        ref={stage}
        photos={photos}
        index={index}
        onIndexChange={setWanted}
        renderPhoto={renderPhoto}
        from={from}
        measure={measure}
        startZoom={startZoom}
        startDrop={startDrop}
        accessibilityLabel={photo.title}
        onClosing={() => onStatusBarChange("page")}
        onClosed={onClosed}
        onPress={() => setBare(!bare)}
        onLongPress={() => {
          haptic("long-press");
          setSheet(true);
        }}
        onZoomedChange={setBare}
        center={status && <Status {...status} onRetry={retry} />}
      >
        <Animated.View
          pointerEvents={bare ? "none" : "box-none"}
          accessibilityElementsHidden={bare}
          importantForAccessibility={bare ? "no-hide-descendants" : "auto"}
          style={[StyleSheet.absoluteFill, { justifyContent: "space-between" }, around]}
        >
          <TopBar
            surface="media"
            align="center"
            title={`${index + 1} / ${photos.length}`}
            leading={<TopBarBack onPress={() => stage.current?.close()} />}
            trailing={
              <IconButton icon={EllipsisIcon} label="更多" onPress={() => setSheet(true)} />
            }
          />
          <View
            pointerEvents="box-none"
            className="gap-4 pt-4"
            style={{ ...sides, paddingBottom: insets.bottom + 16 }}
          >
            <View pointerEvents="none" className="gap-0.5">
              <Text className="text-soft-lg font-semibold text-soft-text-on-media">
                {photo.title}
              </Text>
              <Text className="text-soft-sm text-soft-text-on-media opacity-80">
                {photo.credit}
              </Text>
            </View>
            <View pointerEvents="box-none" className="flex-row justify-between">
              <Tool
                icon={photo.liked ? HeartFilledIcon : HeartIcon}
                label={photo.liked ? "取消喜欢" : "喜欢"}
                onPress={() => onLike(photo)}
              />
              <Tool icon={MessageIcon} label="评论" onPress={() => onComment(photo)} />
              <Tool icon={Share2Icon} label="分享" onPress={() => onShare(photo)} />
              <Tool icon={DownloadIcon} label="保存到相册" onPress={save} />
            </View>
          </View>
        </Animated.View>
      </PhotoStage>

      <ActionSheet
        visible={sheet}
        onClose={() => setSheet(false)}
        items={[
          { icon: DownloadIcon, label: "保存到相册", onPress: save },
          { icon: Share2Icon, label: "分享", onPress: () => onShare(photo) },
          { icon: ScanTextIcon, label: "识别图中文字", onPress: () => onReadText(photo) },
          { icon: TrashIcon, label: "删除", onPress: () => setAsking(true), danger: true },
        ]}
      />
      <Dialog
        visible={asking}
        title="删除这张照片？"
        message="删除后不能恢复。"
        onRequestClose={deleting ? undefined : () => setAsking(false)}
        actions={
          <>
            <Button
              variant="secondary"
              label="取消"
              onPress={() => setAsking(false)}
              disabled={deleting}
            />
            <Button
              variant="danger-solid"
              label="删除"
              onPress={remove}
              status={deleting ? "loading" : "idle"}
            />
          </>
        }
      />
    </>
  );
}

function Tool(props: { icon: IconComponent; label: string; onPress: () => void }) {
  return <IconButton {...props} variant="media" />;
}

/** 一张图现在怎么样。没有记录就是还没开始 */
type Picture = {
  /** 下载了多少，从 0 到 1 */
  progress?: number;
  /** 原图的地址，下载好了才有 */
  original?: ImageSourcePropType;
  /** 已经显示出来了 */
  shown?: boolean;
  failure?: string;
  /** 第几次重试 */
  attempt?: number;
};

/** 看到哪张就去加载哪张的原图。先把小图模糊了垫在下面，原图好了再淡入，中间不空白 */
function usePictures(
  photo: ViewerPhoto | undefined,
  loadOriginal: PhotoViewerProps["loadOriginal"],
) {
  const [pictures, setPictures] = useState<Record<string, Picture>>({});
  const update = (id: string, change: Picture) =>
    setPictures((before) => ({ ...before, [id]: { ...before[id], ...change } }));

  const load = async (target: ViewerPhoto) => {
    const { id } = target;
    const attempt = (pictures[id]?.attempt ?? -1) + 1;
    // 图片要重新挂载才会再加载一次
    update(id, { progress: undefined, original: undefined, failure: undefined, attempt });
    if (!loadOriginal) return;
    const result = await loadOriginal(target, (progress) => update(id, { progress })).catch(() => ({
      failure: "原图没加载出来",
    }));
    update(id, "image" in result ? { original: result.image } : result);
  };
  const started = photo && pictures[photo.id] !== undefined;
  useEffect(() => {
    if (photo && loadOriginal && !started) void load(photo);
  }, [photo?.id]);

  const picture = photo && pictures[photo.id];
  const waiting = loadOriginal !== undefined && !picture?.shown;
  return {
    status: (waiting || picture?.failure !== undefined) && {
      progress: picture?.progress,
      failure: picture?.failure,
    },
    retry: () => photo && load(photo),
    renderPhoto: (target: ViewerPhoto): ReactNode => {
      const { original, attempt = 0 } = pictures[target.id] ?? {};
      return (
        <>
          <Layer
            key={`image ${attempt}`}
            source={target.image}
            blurred={loadOriginal !== undefined}
            // 原图还会来，小图没出来不用说
            onError={() => loadOriginal ?? update(target.id, { failure: "图片没加载出来" })}
          />
          {original && (
            <Original
              source={original}
              onLoad={() => update(target.id, { shown: true })}
              onError={() => update(target.id, { original: undefined, failure: "原图没加载出来" })}
            />
          )}
        </>
      );
    },
  };
}

function Layer({
  blurred = false,
  ...image
}: {
  source: ImageSourcePropType;
  blurred?: boolean;
  onLoad?: () => void;
  onError: () => void;
}) {
  return (
    <Image
      {...image}
      fadeDuration={0}
      blurRadius={blurred ? 10 : 0}
      accessible={false}
      // 写在 style 里：不写死宽高时，图片会按自己的大小显示
      style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
    />
  );
}

function Original({
  onLoad,
  ...image
}: {
  source: ImageSourcePropType;
  onLoad: () => void;
  onError: () => void;
}) {
  const shown = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: shown.get() }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, fade]}>
      <Layer
        {...image}
        onLoad={() => {
          shown.set(move(1));
          onLoad();
        }}
      />
    </Animated.View>
  );
}

/** 正中间的一条：正在加载原图，或者没加载出来 */
function Status({
  progress,
  failure,
  onRetry,
}: {
  progress?: number;
  failure?: string;
  onRetry: () => void;
}) {
  const color = useColor("text-on-media");
  const box =
    "h-9 flex-row items-center gap-2 overflow-hidden rounded-soft-full bg-soft-bg-media-overlay";
  if (failure !== undefined) {
    return (
      <Pressable accessibilityRole="button" hitSlop={6} onPress={onRetry}>
        {({ pressed }) => (
          <View className={`${box} px-4`}>
            <PressLayer pressed={pressed} />
            <Text className="text-soft-sm text-soft-text-on-media">{failure}，点按重试</Text>
          </View>
        )}
      </Pressable>
    );
  }
  return (
    <View
      pointerEvents="none"
      accessible
      accessibilityLiveRegion="polite"
      className={`${box} pl-3 pr-4`}
    >
      <Spinner size={20} color={color} />
      <Text className="text-soft-sm text-soft-text-on-media">
        正在加载原图{progress !== undefined && ` ${Math.round(progress * 100)}%`}
      </Text>
    </View>
  );
}
