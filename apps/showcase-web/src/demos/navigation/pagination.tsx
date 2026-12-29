import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Row } from "../../row";

const href = (page: number) => `?page=${page}#pagination`;

export function PaginationDemo() {
  const [page, setPage] = useState(5);
  return (
    <div className="flex flex-col gap-4">
      <Row label="点了换页">
        <Pagination page={page} pageCount={12} onPageChange={setPage} />
      </Row>
      <Row label="每页有网址">
        <Pagination page={1} pageCount={12} href={href} />
      </Row>
      <Row label="页数不多">
        <Pagination page={3} pageCount={5} href={href} />
      </Row>
      <Row label="最后一页">
        <Pagination page={12} pageCount={12} href={href} />
      </Row>
      <Row label="正在换页">
        <Pagination page={2} pageCount={4} onPageChange={() => {}} disabled />
      </Row>
    </div>
  );
}
