import { Download, FileSpreadsheet } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropZone } from "@/components/ui/drop-zone";
import { EmptyState } from "@/components/ui/empty-state";
import { UploadFileList } from "@/components/ui/file-upload";
import { FormItem } from "@/components/ui/form-item";
import { ImportResult } from "@/components/ui/import-result";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatusDot } from "@/components/ui/status-dot";
import { Steps } from "@/components/ui/steps";
import { Table, type TableColumn } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { downloadCsv } from "./download-csv";
import {
  type CheckedRow,
  checkRows,
  countRows,
  type Duplicates,
  IMPORT_HEAD,
  type ImportScope,
  MAX_ROWS,
} from "./import-check.ts";
import { useUnsaved } from "./leave-dialog";
import { PageBody } from "./page-body";
import { useHere } from "./use-here";
import { type ImportFile, type ReadFile, useImportFile } from "./use-import-file";
import { usePaged } from "./use-paged";
import { useSubmit } from "./use-submit";

const STEPS = [{ label: "上传文件" }, { label: "核对数据" }, { label: "完成" }];
const MAX_MB = 20;
/** 结果里先列出几行，其余的下载后看 */
const FEW = 4;

const DUPLICATES: readonly { value: Duplicates; label: string }[] = [
  { value: "skip", label: "跳过" },
  { value: "replace", label: "用新数据覆盖" },
];

const count = (value: number) => value.toLocaleString("en-US");
const isWrong = ({ result }: CheckedRow) => result === "wrong";

const downloadWrong = (rows: readonly CheckedRow[]) =>
  downloadCsv("没有导入的行", [
    ["行号", ...IMPORT_HEAD, "原因"],
    ...rows
      .filter(isWrong)
      .map(({ line, name, email, department, role, reason }) => [
        line,
        name,
        email,
        department,
        role,
        reason,
      ]),
  ]);

/** 导入成员：上传、核对、看结果。核对完点“导入”才写入，之前随时能退回去换文件 */
export function ImportMembers({
  file: firstFile,
  step: firstStep = 0,
  scope,
  onRead,
  onImport,
  onDone,
  onBack,
  onUnsavedChange,
}: {
  /** 打开时已经传好的文件 */
  file?: ImportFile;
  /** 打开时停在第几步，从 0 开始。0 以后的要同时传 file */
  step?: 0 | 1 | 2;
  scope: ImportScope;
  onRead: ReadFile;
  /** 只交能导入的行，result 说明是新加还是覆盖。没成功时返回原因 */
  onImport: Request<[rows: readonly CheckedRow[]]>;
  /** 导入完去看成员 */
  onDone: () => void;
  onBack: () => void;
  /** 有没有还没导入的文件，做法和 FormPage 一样 */
  onUnsavedChange?: (unsaved: boolean) => void;
}) {
  const [step, setStep] = useState(firstStep);
  const [duplicates, setDuplicates] = useState<Duplicates>("skip");
  const [touched, setTouched] = useState(false);
  /** 写进去的那一份。之后成员名单更新了，再检查一遍就都成了“已有的” */
  const [written, setWritten] = useState<readonly CheckedRow[]>();
  const { file, rows, start, clear } = useImportFile(firstFile, onRead);
  const box = useRef<HTMLDivElement>(null);
  const here = useHere();

  const checked = useMemo(
    () => checkRows(rows ?? [], scope, duplicates),
    [rows, scope, duplicates],
  );
  const counts = countRows(checked);

  const { status, failure, submit, reset } = useSubmit(async () => {
    const reason = await attempt(() =>
      onImport(checked.filter(({ result }) => result === "add" || result === "replace")),
    );
    if (!here.current) {
      if (reason) toast.error(`成员没有导入：${reason}`);
      else toast.success(`已经导入 ${count(counts.imported)} 位成员`);
    }
    return reason;
  });
  const busy = status === "busy";

  // 已经交给接口的，离开也会接着导入，不用拦
  const unsaved = touched && step < 2 && !busy;
  useUnsaved(unsaved, onUnsavedChange);

  // 换了一步，焦点放到新一步的标题上，接着按 Tab 就是第一项
  const before = useRef(step);
  useEffect(() => {
    if (before.current === step) return;
    before.current = step;
    const heading = box.current?.querySelector("h2");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus();
  }, [step]);

  const go = (next: 0 | 1 | 2) => {
    reset();
    setStep(next);
  };
  const send = async () => {
    if (!(await submit())) return;
    setWritten(checked);
    setStep(2);
  };
  const startOver = () => {
    clear();
    setDuplicates("skip");
    setTouched(false);
    setWritten(undefined);
    go(0);
  };

  const narrow = "mx-auto w-full max-w-190";
  return (
    <PageBody
      header={
        <div className={step === 1 ? undefined : narrow}>
          <PageHeader type="form" title="导入成员" onBack={onBack} />
        </div>
      }
    >
      <div ref={box} className="flex flex-col gap-4">
        <div inert={busy} className={narrow}>
          <Steps
            steps={STEPS}
            current={step}
            onSelect={step === 1 ? (index) => index === 0 && go(0) : undefined}
          />
        </div>
        {step === 0 && (
          <UploadStep
            className={narrow}
            file={file}
            ready={rows !== undefined}
            duplicates={duplicates}
            onDuplicatesChange={(next) => {
              setDuplicates(next);
              setTouched(true);
            }}
            onPick={(picked) => {
              setTouched(true);
              void start(picked);
            }}
            onRetry={file?.source && (() => file.source && void start(file.source))}
            onRemove={() => {
              clear();
              setTouched(false);
            }}
            onCancel={onBack}
            onNext={() => go(1)}
          />
        )}
        {step === 1 && (
          <CheckStep
            rows={checked}
            busy={busy}
            // 又在提交了，上次的先收起来
            failure={busy ? undefined : failure}
            onCloseFailure={reset}
            onBack={() => go(0)}
            onImport={send}
          />
        )}
        {step === 2 && (
          <ResultStep
            className={narrow}
            rows={written ?? checked}
            onAgain={startOver}
            onDone={onDone}
          />
        )}
      </div>
    </PageBody>
  );
}

function UploadStep({
  className,
  file,
  ready,
  duplicates,
  onDuplicatesChange,
  onPick,
  onRetry,
  onRemove,
  onCancel,
  onNext,
}: {
  className: string;
  file: ReturnType<typeof useImportFile>["file"];
  /** 文件读好了，能去下一步 */
  ready: boolean;
  duplicates: Duplicates;
  onDuplicatesChange: (duplicates: Duplicates) => void;
  onPick: (file: File) => void;
  onRetry?: () => void;
  onRemove: () => void;
  onCancel: () => void;
  onNext: () => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  /** 点过“下一步”，但是文件还没准备好 */
  const [asked, setAsked] = useState(false);
  const missing =
    file === undefined
      ? "请先选择文件"
      : file.state === "error"
        ? "这个文件不能用，请换一个"
        : "文件还没传完，传完再点下一步";
  return (
    <form
      ref={form}
      noValidate
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) return onNext();
        setAsked(true);
        form.current?.querySelector<HTMLInputElement>("input[type=file]")?.focus();
      }}
    >
      <Card
        title="上传文件"
        footer={
          <>
            <Button type="button" variant="outline" onClick={onCancel}>
              取消
            </Button>
            <Button type="submit">下一步</Button>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-3 rounded-ui-md bg-ui-bg-sunken p-3">
          <FileSpreadsheet size={20} className="shrink-0 text-ui-text-secondary" />
          <div className="flex min-w-40 flex-1 flex-col">
            <p className="text-ui-md font-medium text-ui-text-primary">先下载模板</p>
            <p className="text-ui-sm text-ui-text-secondary">按模板里的表头填写，每行一个成员。</p>
          </div>
          <Button
            type="button"
            variant="outline"
            icon={Download}
            onClick={() => downloadCsv("成员导入模板", [IMPORT_HEAD])}
          >
            下载模板
          </Button>
        </div>
        <DropZone
          accept=".xlsx,.csv"
          maxMB={MAX_MB}
          description={`支持 xlsx、csv，不超过 ${MAX_MB} MB、${count(MAX_ROWS)} 行`}
          label="选择要导入的文件"
          error={asked && !ready ? missing : undefined}
          onSelect={([picked]) => {
            setAsked(false);
            if (picked) onPick(picked);
          }}
        />
        {file && (
          <UploadFileList
            label="要导入的文件"
            value={[file]}
            onRemove={() => {
              setAsked(false);
              onRemove();
            }}
            onRetry={onRetry}
          />
        )}
        <FormItem label="遇到重复的邮箱" required>
          <RadioGroup layout="horizontal" value={duplicates} onValueChange={onDuplicatesChange}>
            {DUPLICATES.map(({ value, label }) => (
              <Radio key={value} value={value}>
                {label}
              </Radio>
            ))}
          </RadioGroup>
        </FormItem>
      </Card>
    </form>
  );
}

/** 检查结果怎么写。有问题的写原因 */
function resultOf({ result, reason }: CheckedRow) {
  if (result === "wrong") return <StatusDot tone="error">{reason}</StatusDot>;
  if (result === "skip") return <StatusDot tone="neutral">已经是成员，会跳过</StatusDot>;
  if (result === "replace") return <StatusDot tone="info">已经是成员，会覆盖</StatusDot>;
  return <StatusDot tone="success">可以导入</StatusDot>;
}

const COLUMNS: readonly TableColumn<CheckedRow>[] = [
  { key: "line", title: "行号", width: 80, render: ({ line }) => line },
  { key: "name", title: "姓名", width: 136, render: ({ name }) => name || null },
  { key: "email", title: "邮箱", width: 240, render: ({ email }) => email || null },
  { key: "department", title: "部门", width: 136, render: ({ department }) => department || null },
  { key: "role", title: "角色", width: 120, render: ({ role }) => role || null },
  { key: "result", title: "检查结果", render: resultOf },
];

function CheckStep({
  rows,
  busy,
  failure,
  onCloseFailure,
  onBack,
  onImport,
}: {
  rows: readonly CheckedRow[];
  busy: boolean;
  failure?: string;
  onCloseFailure: () => void;
  onBack: () => void;
  onImport: () => void;
}) {
  const [show, setShow] = useState<"all" | "wrong">("all");
  const { imported, skipped, wrong } = countRows(rows);
  const found = show === "all" ? rows : rows.filter(isWrong);
  const { shown, page, pageSize, setPage, setPageSize, scrollKey } = usePaged(found, show, 8);
  const note = [
    wrong > 0 && "有问题的行不会导入，可以改好后重新上传。",
    skipped > 0 && `${count(skipped)} 行已经是成员，会跳过。`,
  ].filter(Boolean);
  return (
    <>
      {/* 设计稿这一步没有标题，留给读屏和换步后的焦点 */}
      <h2 className="sr-only">核对数据</h2>
      {failure && (
        <Banner
          tone="error"
          title={`没有导入：${failure}`}
          description="一行都没有写入，可以再试一次。"
          onClose={onCloseFailure}
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          aria-label="看哪些行"
          options={[
            { value: "all", label: `全部 ${count(rows.length)}` },
            { value: "wrong", label: `有问题 ${count(wrong)}` },
          ]}
          value={show}
          onValueChange={setShow}
        />
        <p className="min-w-0 text-ui-sm text-ui-text-secondary">
          {note.length > 0 ? note.join("") : "都检查过了，没有问题。"}
        </p>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          {wrong > 0 && (
            <Button variant="outline" icon={Download} onClick={() => downloadWrong(rows)}>
              下载有问题的行
            </Button>
          )}
          <Button variant="outline" disabled={busy} onClick={onBack}>
            上一步
          </Button>
          <Button loading={busy} disabled={imported === 0} onClick={onImport}>
            {imported === 0 ? "没有能导入的行" : `导入 ${count(imported)} 行`}
          </Button>
        </div>
      </div>
      <Table
        framed
        label="要导入的成员"
        columns={COLUMNS}
        rows={shown}
        rowKey={({ line }) => String(line)}
        rowState={(row) => (isWrong(row) ? "error" : "default")}
        scrollKey={scrollKey}
        empty={
          found.length === 0 ? (
            <EmptyState title="没有有问题的行" description="每一行都能导入。" />
          ) : undefined
        }
        footer={
          found.length > 0 && (
            <Pagination
              page={page}
              onPageChange={setPage}
              total={found.length}
              unit="行"
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              pageSizes={[8, 20, 50, 100]}
            />
          )
        }
      />
    </>
  );
}

const WRONG_COLUMNS: readonly TableColumn<CheckedRow>[] = [
  { key: "line", title: "行号", width: 80, render: ({ line }) => line },
  { key: "email", title: "邮箱", render: ({ email }) => email || null },
  { key: "reason", title: "原因", width: 320, render: ({ reason }) => reason },
];

function ResultStep({
  className,
  rows,
  onAgain,
  onDone,
}: {
  className: string;
  rows: readonly CheckedRow[];
  onAgain: () => void;
  onDone: () => void;
}) {
  const wrong = rows.filter(isWrong);
  const { imported, skipped } = countRows(rows);
  const written = `已写入 ${count(imported)} 行${skipped > 0 ? `，跳过 ${count(skipped)} 行已有的` : ""}。`;
  return (
    <div className={className}>
      <Card
        title="导入结果"
        footer={
          <>
            <Button variant="outline" onClick={onAgain}>
              重新上传
            </Button>
            <Button onClick={onDone}>查看成员</Button>
          </>
        }
      >
        {wrong.length === 0 ? (
          <ImportResult type="success" title="导入完成" description={written} />
        ) : (
          <>
            <ImportResult
              type="partial"
              title={`有 ${count(wrong.length)} 行没有导入`}
              description={`${written}下载失败的行，改好后重新上传。`}
              actions={[{ label: "下载失败的行", onClick: () => downloadWrong(rows) }]}
            />
            <Table
              bare
              density="sm"
              label="没有导入的行"
              columns={WRONG_COLUMNS}
              rows={wrong.slice(0, FEW)}
              rowKey={({ line }) => String(line)}
            />
            {wrong.length > FEW && (
              <p className="text-ui-sm text-ui-text-secondary">
                只显示前 {FEW} 行，下载后查看全部 {count(wrong.length)} 行。
              </p>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
