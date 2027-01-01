import { useState } from "react";
import { ContextMenu } from "@ui/desktop/context-menu";
import { DropCover } from "@ui/desktop/drop-zone";
import { MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { FileGrid, FileItem, type FileItemProps } from "../../components/file-item";
import { Row } from "../../row";
import { FILES_LIST, FILES_MANY } from "../../samples/files-list";
import { FILES_BROKEN, FILES_PICTURES } from "../../samples/files-pictures";

const FILE_ITEM_KINDS: [string, FileItemProps][] = [
  ["文件", { name: "会议记录.md", detail: "86 KB" }],
  ["文件夹", { name: "新建文件夹", detail: "12 项", folder: true }],
  ["图片", { name: "封面图.png", detail: "8.6 MB", src: null }],
];

export function FileItemDemo() {
  return (
    <>
      {FILE_ITEM_KINDS.map(([label, file]) => (
        <Row key={label} label={label}>
          <div className="flex flex-wrap gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm *:w-36">
            <FileItem {...file} />
            <FileItem {...file} selected />
            <FileItem {...file} cut />
            {file.folder && <FileItem {...file} dropping />}
            <FileItem {...file} disabled />
          </div>
        </Row>
      ))}
      <Row label="按后缀换图标">
        <div className="flex flex-wrap gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm *:w-36">
          <FileItem name="预算.xlsx" detail="640 KB" />
          <FileItem name="录音.m4a" detail="24 MB" />
          <FileItem name="演示视频.mp4" detail="32 MB" />
          <FileItem name="素材.zip" detail="48 MB" />
          <FileItem name="配置.json" detail="2 KB" />
          <FileItem name="没有后缀的" detail="1 KB" />
        </div>
      </Row>
      <Row label="特殊情况">
        <div className="flex flex-wrap gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm *:w-36">
          <FileItem name="山.png" detail="3.1 MB" src={FILES_PICTURES.noon} />
          <FileItem name="没加载出来.png" detail="3.1 MB" src={FILES_BROKEN} />
          <FileItem name="2026 年第四季度产品发布会记录.docx" detail="1.2 MB" selected />
          <FileItem name="第 1.5 节 关于名称里有点但不是后缀" detail="没有后缀" />
          <FileItem name="没有说明.txt" />
        </div>
      </Row>
      <Row label="能操作的宫格">
        <FileGridLive />
      </Row>
      <Row label="3000 个">
        <FileGridMany />
      </Row>
    </>
  );
}

/** 能真的操作的一块：选中、改名、剪切、粘贴、拖进文件夹、删除 */
function FileGridLive() {
  const [files, setFiles] = useState(FILES_LIST);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["first"]));
  const [cut, setCut] = useState<ReadonlySet<string>>(new Set());
  const [renaming, setRenaming] = useState<string | null>(null);
  const [said, setSaid] = useState("单击选中，双击打开，从空白处拖是框选");
  const nameOf = (key: string) => files.find((file) => file.key === key)?.name ?? "";
  const remove = (keys: readonly string[]) =>
    setFiles((now) => now.filter(({ key }) => !keys.includes(key)));
  const [only] = selected;
  return (
    <div className="relative flex w-full flex-col gap-2">
      <ContextMenu
        width="sm"
        menu={() =>
          selected.size > 0 ? (
            <>
              <MenuItem disabled={selected.size > 1} onSelect={() => setRenaming(only ?? null)}>
                重命名
              </MenuItem>
              <MenuItem onSelect={() => setCut(selected)}>剪切</MenuItem>
              <MenuDivider />
              <MenuItem danger onSelect={() => remove([...selected])}>
                删除 {selected.size} 项
              </MenuItem>
            </>
          ) : (
            <MenuItem onSelect={() => setFiles(FILES_LIST)}>全部放回来</MenuItem>
          )
        }
      >
        <FileGrid
          label="会议记录"
          className="h-110 w-full rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm"
          items={files}
          selected={selected}
          onSelectedChange={setSelected}
          onOpen={(key) => setSaid(`打开了“${nameOf(key)}”`)}
          onPreview={(key) => setSaid(`预览“${nameOf(key)}”`)}
          onDelete={remove}
          cut={cut}
          onCut={(keys) => setCut(new Set(keys))}
          onPaste={() => {
            setSaid(cut.size > 0 ? `粘贴了 ${cut.size} 项` : "没有剪切的东西");
            setCut(new Set());
          }}
          renaming={renaming}
          onRenamingChange={setRenaming}
          onRename={(key, name) => {
            if (files.some((file) => file.key !== key && file.name === name))
              return "已经有同名的文件";
            setFiles((now) => now.map((file) => (file.key === key ? { ...file, name } : file)));
            return undefined;
          }}
          onMove={(keys, folder, copy) => {
            setSaid(`${copy ? "复制" : "移动"} ${keys.length} 项到“${nameOf(folder)}”`);
            if (!copy) remove(keys);
          }}
          onDropFiles={(dropped, folder) =>
            setSaid(`把 ${dropped.length} 个文件添加到“${nameOf(folder)}”`)
          }
          empty={<span className="text-ui-sm text-ui-text-secondary">这个文件夹是空的</span>}
        />
      </ContextMenu>
      <DropCover
        className="bottom-8"
        title="松开，添加到“会议记录”"
        onSelect={(dropped) => setSaid(`把 ${dropped.length} 个文件添加到这里`)}
      />
      <span role="status" className="text-ui-sm text-ui-text-secondary">
        {said}。已选 {selected.size} 项
      </span>
    </div>
  );
}

function FileGridMany() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  return (
    <FileGrid
      label="扫描件"
      className="h-80 w-full rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm"
      items={FILES_MANY}
      selected={selected}
      onSelectedChange={setSelected}
    />
  );
}
