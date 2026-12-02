import { CONDITION_LABELS } from "../services/placementRules.js";
import { formatStatus, SORT_LABELS } from "../services/format.js";

function FacetSelect({ label, value, options, onChange, allLabel }) {
  return (
    <label className="filter">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// Search box, six filters and sorting for the catalogue. It holds no data of its own:
// values come in through props and every change goes out through onChange.
export default function FilterBar({ filters, facets, search, onSearch, onChange, onReset, activeFilters }) {
  const counted = (list) => list.map((item) => ({ value: item.value, label: `${item.value} (${item.count})` }));
  const ready = Boolean(facets);

  return (
    <form className="filter-bar" role="search" onSubmit={(event) => event.preventDefault()}>
      <label className="filter filter-search">
        <span>Search</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Title, accession number, material…"
          autoComplete="off"
        />
      </label>

      <fieldset className="filter-grid" disabled={!ready}>
        <legend className="visually-hidden">Filters</legend>
        <FacetSelect
          label="Category"
          allLabel="All categories"
          value={filters.category}
          options={ready ? counted(facets.category) : []}
          onChange={(category) => onChange({ category })}
        />
        <FacetSelect
          label="Period"
          allLabel="All periods"
          value={filters.period}
          options={ready ? counted(facets.period) : []}
          onChange={(period) => onChange({ period })}
        />
        <FacetSelect
          label="Region"
          allLabel="All regions"
          value={filters.region}
          options={ready ? counted(facets.region) : []}
          onChange={(region) => onChange({ region })}
        />
        <FacetSelect
          label="Material"
          allLabel="All materials"
          value={filters.material}
          options={ready ? counted(facets.material) : []}
          onChange={(material) => onChange({ material })}
        />
        <FacetSelect
          label="Status"
          allLabel="Any status"
          value={filters.status}
          options={ready ? facets.status.map((value) => ({ value, label: formatStatus(value) })) : []}
          onChange={(status) => onChange({ status })}
        />
        <FacetSelect
          label="Condition"
          allLabel="Any condition"
          value={filters.minCondition}
          options={
            ready
              ? facets.condition
                  .filter((value) => value > 1)
                  .map((value) => ({ value: String(value), label: `${CONDITION_LABELS[value]} or better` }))
              : []
          }
          onChange={(minCondition) => onChange({ minCondition })}
        />
      </fieldset>

      <div className="filter-row">
        <label className="filter">
          <span>Sort by</span>
          <select value={filters.sort} onChange={(event) => onChange({ sort: event.target.value })}>
            {(ready ? facets.sort : Object.keys(SORT_LABELS)).map((field) => (
              <option key={field} value={field}>
                {SORT_LABELS[field] || field}
              </option>
            ))}
          </select>
        </label>
        <label className="filter">
          <span>Order</span>
          <select value={filters.order} onChange={(event) => onChange({ order: event.target.value })}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
        <button type="button" className="button button-quiet" onClick={onReset} disabled={activeFilters === 0}>
          Clear filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
        </button>
      </div>
    </form>
  );
}
