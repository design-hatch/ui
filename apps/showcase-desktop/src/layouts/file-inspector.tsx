import { startTransition, useState } from "react";
import { ColorField, type ColorFieldProps } from "@/components/ui/color-field";
import { isComposing } from "@/components/ui/lib";
import { NumberField } from "@/components/ui/number-field";
import {
  PropertyEmpty,
  PropertyGroup,
  PropertyPanel,
  type PropertyPanelProps,
  PropertyRow,
  PropertySwitch,
} from "@/components/ui/property-panel";
import { TextField } from "@/components/ui/text-field";
import { modifiedText, nameProblem } from "./documents";
import { FILE_KINDS, type FileItem, itemDetail, kindOf, splitFileName } from "./files";
import type { FileEdit, FilesState } from "./use-files";

const MANY = "多个值";

/** 都一样时是那个值，不一样时是 undefined */
function common<Value>(items: readonly FileItem[], read: (item: FileItem) => Value) {
  const [first, ...rest] = items.map(read);
  return rest.every((value) => value === first) ? first : undefined;
}

export type FileInspectorProps = Pick<PropertyPanelProps, "width" | "className"> &
  Pick<ColorFieldProps, "swatches"> & { files: FilesState };

/** 选中的文件是什么、怎么整理。改了马上存，中间的内容跟着变；选了几个时改的是全部 */
export function FileInspector({ files, swatches, ...props }: FileInspectorProps) {
  const { chosen } = files;
  const [first] = chosen;
  if (!first)
    return (
      <PropertyPanel {...props}>
        <PropertyEmpty />
      </PropertyPanel>
    );
  const ids = chosen.map(({ id }) => id);
  const edit = (change: Omit<FileEdit, "name">) => files.edit(ids, change);
  const one = chosen.length === 1;
  const kind = common(chosen, kindOf);
  const label = FILE_KINDS.find(({ value }) => value === kind)?.label ?? "文件";
  /** 换了选中的，框里没写完的不留给下一个 */
  const key = ids.join();
  return (
    <PropertyPanel {...props}>
      <PropertyGroup title={one ? `${label}信息` : `已选 ${chosen.length} 个对象`}>
        <PropertyRow label="名称">
          <NameField key={key} item={one ? first : undefined} files={files} />
        </PropertyRow>
        {kind === "image" ? (
          <PropertyRow label="尺寸">
            {(["width", "height"] as const).map((side) => {
              const value = common(chosen, (item) => item[side]);
              return (
                <NumberField
                  key={`${key} ${side}`}
                  plain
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
          </PropertyRow>
        ) : (
          one && (
            <>
              <PropertyRow label={first.folder ? "内容" : "大小"}>
                <Fact>{itemDetail(first)}</Fact>
              </PropertyRow>
              <PropertyRow label="修改">
                <Fact>{modifiedText(first.modified, files.now)}</Fact>
              </PropertyRow>
            </>
          )
        )}
      </PropertyGroup>
      <PropertyGroup title="整理">
        <PropertyRow label="标记色">
          <MarkField key={key} items={chosen} swatches={swatches} onEdit={edit} />
        </PropertyRow>
        <PropertyRow label="收藏" end>
          <PropertySwitch
            label="收藏"
            checked={common(chosen, (item) => !!item.starred) ?? null}
            onCheckedChange={(starred) => edit({ starred })}
          />
        </PropertyRow>
      </PropertyGroup>
    </PropertyPanel>
  );
}

const Fact = ({ children }: { children: string }) => (
  <span className="flex min-h-8 items-center font-ui-number text-ui-sm text-ui-text-primary select-text">
    {children}
  </span>
);

/** 名称不带后缀写，存的时候接回去。回车、离开时存，Esc 换回原来的。选了几个时不能一起改名 */
function NameField({ item, files }: { item?: FileItem; files: FilesState }) {
  const { stem, extension } = splitFileName(item ?? { name: "" });
  const [draft, setDraft] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const cancel = () => {
    setDraft(undefined);
    setProblem(undefined);
  };
  const save = async () => {
    if (!item || draft === undefined) return;
    const name = draft.trim();
    if (name === stem) return cancel();
    const reason = nameProblem(name, []) ?? (await files.rename(item.id, name + extension));
    setProblem(reason);
    if (!reason) setDraft(undefined);
  };
  return (
    <TextField
      label="名称"
      labelHidden
      clearable={false}
      className="flex-1"
      readOnly={!!item?.upload}
      disabled={!item}
      placeholder={item ? undefined : MANY}
      error={problem}
      value={draft ?? stem}
      onValueChange={(value: string) => {
        setDraft(value);
        setProblem(undefined);
      }}
      onBlur={() => void save()}
      onKeyDown={(event) => {
        if (isComposing(event)) return;
        if (event.key === "Enter") void save();
        if (event.key !== "Escape" || draft === undefined) return;
        event.stopPropagation();
        cancel();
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
      labelHidden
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
