type Props = {
  page: number;
  pageSize: number;
  total: number;
  onChangePage: (page: number) => void;
};

export function PaginationBar({ page, pageSize, total, onChangePage }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const canPrev = page > 1;
  const canNext = page < totalPages;
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Page <span className="font-semibold text-slate-800">{page}</span> of{' '}
        <span className="font-semibold text-slate-800">{totalPages}</span>
        <span className="text-slate-300"> · </span>
        <span className="font-semibold text-slate-800">{total}</span> issues
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-secondary !px-3 !py-2 text-xs sm:text-sm"
          disabled={!canPrev}
          onClick={() => onChangePage(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn-secondary !px-3 !py-2 text-xs sm:text-sm"
          disabled={!canNext}
          onClick={() => onChangePage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
