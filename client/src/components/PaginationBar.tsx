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
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-600">
        Page <span className="font-medium text-slate-900">{page}</span> of{' '}
        <span className="font-medium text-slate-900">{totalPages}</span>
        <span className="text-slate-400"> · </span>
        <span className="font-medium text-slate-900">{total}</span> issues
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-40"
          disabled={!canPrev}
          onClick={() => onChangePage(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-40"
          disabled={!canNext}
          onClick={() => onChangePage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
