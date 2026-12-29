import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Row } from "../../row";

export function PaginationDemo() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  return (
    <>
      <Row label="完整">
        <Pagination
          page={page}
          onPageChange={setPage}
          total={1284}
          pageSize={size}
          onPageSizeChange={(next) => {
            setSize(next);
            setPage(1);
          }}
        />
      </Row>
      <Row label="页数少">
        <Pagination page={Math.min(page, 3)} onPageChange={setPage} total={52} pageSize={20} />
      </Row>
      <Row label="换单位">
        <Pagination page={1} onPageChange={() => {}} total={36} unit="行" pageSize={50} />
      </Row>
      <Row label="简洁">
        <Pagination type="simple" page={page} pageCount={65} onPageChange={setPage} />
      </Row>
      <Row label="没有总数">
        <Pagination
          type="cursor"
          onPrevious={page > 1 ? () => setPage(page - 1) : undefined}
          onNext={() => setPage(page + 1)}
        />
      </Row>
    </>
  );
}
