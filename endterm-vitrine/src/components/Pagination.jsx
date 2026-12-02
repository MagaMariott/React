// Page buttons plus the page-size selector.
function pageWindow(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
}

export default function Pagination({ page, totalPages, pageSize, pageSizes, onPage, onPageSize }) {
  const pages = pageWindow(page, totalPages);

  return (
    <nav className="pagination" aria-label="Catalogue pages">
      <div className="pagination-pages">
        <button type="button" className="button button-quiet" onClick={() => onPage(page - 1)} disabled={page <= 1}>
          Previous
        </button>
        {pages.map((value, index) => (
          <span key={value} className="pagination-slot">
            {index > 0 && value - pages[index - 1] > 1 ? <span className="pagination-gap">…</span> : null}
            <button
              type="button"
              className={value === page ? "page-number is-current" : "page-number"}
              aria-current={value === page ? "page" : undefined}
              aria-label={`Page ${value}`}
              onClick={() => onPage(value)}
            >
              {value}
            </button>
          </span>
        ))}
        <button
          type="button"
          className="button button-quiet"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
      <label className="filter filter-inline">
        <span>Per page</span>
        <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}>
          {pageSizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}
