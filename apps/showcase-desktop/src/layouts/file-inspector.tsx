import { startTransition, useEffect, useRef, useState } from "react";
import { isComposing } from "@ui/base-web/composing";
import { ColorField, type ColorFieldProps } from "@ui/desktop/color-field";
import { nameProblem, splitName } from "@ui/desktop/file-name";
import { NumberField } from "@ui/desktop/number-field";
import { usePlatform } from "@ui/desktop/platform";
import {
  InspectorGroup,
  Inspector,
  type InspectorProps,
  InspectorRow,
} from "@ui/desktop/inspector";
import { Switch } from "@ui/desktop/switch";
import { TextField } from "@ui/desktop/text-field";
import { toast } from "@ui/desktop/toast";
import { InspectorEmpty } from "../components/inspector-empty";
import { modifiedText } from "./documents";
import { FILE_KINDS, type FileItem, itemDetail, kindOf } from "./files";
import type { FileEdit, FilesState } from "./use-files";

const MANY = "多个值";

/** 都一样时是那个值，不一样时是 undefined */
function common<Value>(items: readonly FileItem[], read: (item: FileItem) => Value) {
  const [first, ...rest] = items.map(read);
  return rest.every((value) => value === first) ? first : undefined;
}

export type FileInspectorProps = Pick<InspectorProps, "width" | "className"> &
  Pick<ColorFieldProps, "swatches"> & { files: FilesState };

/** 选中的文件是什么、怎么整理。改了马上存，中间的内容跟着变；选了几个时改的是全部 */
export function FileInspector({ files, swatches, ...props }: FileInspectorProps) {
  const { chosen } = files;
  const [first] = chosen;
  if (!first)
    return (
      <Inspector {...props}>
        <InspectorEmpty />
      </Inspector>
    );
  const ids = chosen.map(({ id }) => id);
  const edit = (change: Omit<FileEdit, "name">) => files.edit(ids, change);
  const one = chosen.length === 1;
  const kind = common(chosen, kindOf);
  const label = FILE_KINDS.find(({ value }) => value === kind)?.label ?? "文件";
  /** 换了选中的，框里没写完的不留给下一个 */
  const key = ids.join();
  return (
    <Inspector {...props}>
      <InspectorGroup title={one ? `${label}信息` : `已选 ${chosen.length} 个对象`}>
        <InspectorRow label="名称">
          <NameField key={key} item={one ? first : undefined} files={files} />
        </InspectorRow>
        {kind === "image" ? (
          <InspectorRow label="尺寸">
            {(["width", "height"] as const).map((side) => {
              const value = common(chosen, (item) => item[side]);
              return (
                <NumberField
                  key={`${key} ${side}`}
                  compact
                  label={side === "width" ? "宽" : "高"}
                  prefix={side === "width" ? "宽" : "高"}
                  placeholder={one ? "未知" : MANY}
                  min={1}
                  max={20000}
                  decimals={0}
                  value={value ?? null}
                  onValueCommitted={(next) => {
                    if (next !== null && next !== value) edit({ [side]: next });
                  }}
                />
              );
            })}
          </InspectorRow>
        ) : (
          one && (
            <>
              <InspectorRow label={first.folder ? "内容" : "大小"}>
                <Fact>{itemDetail(first)}</Fact>
              </InspectorRow>
              <InspectorRow label="修改">
                <Fact>{modifiedText(first.modified, files.now)}</Fact>
              </InspectorRow>
            </>
          )
        )}
      </InspectorGroup>
      <InspectorGroup title="整理">
        <InspectorRow label="标记色">
          <MarkField key={key} items={chosen} swatches={swatches} onEdit={edit} />
        </InspectorRow>
        <InspectorRow
          label="收藏"
          trailing={
            <Switch
              aria-label="收藏"
              checked={common(chosen, (item) => !!item.starred) ?? null}
              onCheckedChange={(starred) => edit({ starred })}
            />
          }
        />
      </InspectorGroup>
    </Inspector>
  );
}

const Fact = ({ children }: { children: string }) => (
  <span className="flex min-h-8 items-center font-ui-number text-ui-sm text-ui-text-primary select-text">
    {children}
  </span>
);

/**
 * 名称不带后缀写，存的时候接回去。回车、离开时存，Esc 换回原来的。选了几个时不能一起改名。
 * 没改成的在下面标红；这时已经选了别的，这个框没有了，就用轻提示说
 */
function NameField({ item, files }: { item?: FileItem; files: FilesState }) {
  const platform = usePlatform();
  const { stem, extension } = splitName(item?.name ?? "", item?.folder);
  const [draft, setDraft] = useState<string>();
  const [problem, setProblem] = useState<string>();
  /** 框里现在写的，结果回来时要看它变了没有 */
  const latest = useRef<string>(undefined);
  /** 标着红、还没改对的，和这个框还在不在 */
  const wrong = useRef<string>(undefined);
  const here = useRef(true);
  const write = (value: string | undefined) => {
    latest.current = value;
    wrong.current = undefined;
    setDraft(value);
    setProblem(undefined);
  };
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      if (wrong.current) toast.error(wrong.current);
      wrong.current = undefined;
    };
  }, []);
  const save = async () => {
    if (!item || draft === undefined || wrong.current) return;
    const name = draft.trim() + extension;
    if (name === item.name) return write(undefined);
    const reason =
      (draft.trim() ? nameProblem(name, platform) : "名称不能是空的") ??
      (await files.rename(item.id, name));
    // 等的时候又接着写了，以新写的为准
    if (here.current && latest.current !== draft) return;
    if (!reason) return write(undefined);
    const said = `“${item.name}”没有改名：${reason}`;
    if (!here.current) return toast.error(said);
    wrong.current = said;
    setProblem(reason);
  };
  return (
    <TextField
      label="名称"
      hideLabel
      clearable={false}
      className="flex-1"
      readOnly={!!item?.upload}
      disabled={!item}
      placeholder={item ? undefined : MANY}
      error={problem}
      value={draft ?? stem}
      onValueChange={write}
      onBlur={() => void save()}
      onKeyDown={(event) => {
        if (isComposing(event)) return;
        if (event.key === "Enter") void save();
        if (event.key !== "Escape" || draft === undefined) return;
        event.stopPropagation();
        write(undefined);
      }}
    />
  );
}

/** 拖色板时只在这里跟着变，松手才存 */
function MarkField({
  items,
  swatches,
  onEdit,
}: {
  items: readonly FileItem[];
  swatches: ColorFieldProps["swatches"];
  onEdit: (change: Pick<FileEdit, "color" | "opacity">) => void;
}) {
  const [draft, setDraft] = useState<Pick<FileEdit, "color" | "opacity">>({});
  const color = common(items, (item) => item.color);
  const mixed = !color && items.some((item) => item.color);
  const save = (change: Pick<FileEdit, "color" | "opacity">) =>
    startTransition(() => {
      onEdit(change);
      setDraft({});
    });
  return (
    <ColorField
      label="标记色"
      hideLabel
      swatches={swatches}
      placeholder={mixed ? MANY : "未设置"}
      value={draft.color ?? color ?? null}
      onValueChange={(value) => setDraft((last) => ({ ...last, color: value }))}
      onValueCommitted={(value) => save({ color: value })}
      opacity={draft.opacity ?? common(items, (item) => item.opacity ?? 100) ?? 100}
      onOpacityChange={(value) => setDraft((last) => ({ ...last, opacity: value }))}
      onOpacityCommitted={(value) => save({ opacity: value })}
    />
  );
}
